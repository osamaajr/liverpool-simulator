# Shared campus

## Test locally

Use Node 22.15 or newer. In the repository root, run the following commands.

```sh
npm ci
npm ci --prefix multiplayer
npm run dev:online
```

Open http://127.0.0.1:8791/ in two windows. Pick different usernames or clear the field for a guest tag. Choose **Play online** in each window. Check that the first player sees the second join. Move away from the common spawn to see nameplates. Try changing an outfit in the studio, then press **Enter** to chat or tap the speech bubble. Switch to **Go offline** to leave without losing your position and check the other window for the departure notice. Restart the development command to rebuild edited game files.

With the local server running and all other clients disconnected, run the checks below in a second terminal. Use the installed Chrome channel as shown or omit the prefix after installing Playwright Chromium.

```sh
BROWSER_CHANNEL=chrome npm run test:online
GUEST_VEHICLES=both BROWSER_CHANNEL=chrome node multiplayer/crowd.mjs
```

The first test uses desktop and touch clients plus 18 real sockets. It checks vehicle changes, a table tennis point, a padel rally, spectator range and re-entry, gym equipment, a paired sprint and its saved rankings, the capacity limit, late arrival, malformed input, muting and cleanup. Three more clients check passenger audio, barrier movement, exhaust and skids. Run it only against the loopback Worker. The second command loads the city once, then measures local rendering with 19 guests on foot and again with 19 vehicles. Set `CAPTURE=1` to keep the title and group views in `.snaps/`.

## Shared play

The Worker announces protocol version 2 and the `fleet:1` capability at welcome. A driver claims a vehicle by its original bay, then sends ordinary position updates. The Worker assigns one driver per vehicle, checks seat capacity and boarding distance, and releases passengers when the driver leaves. Older clients still receive the three original ride fields. Refresh both browsers after upgrading to use shared seats.

Each client removes the parked model, shadow and obstacle for a claimed vehicle. Walking and driving use the same interpolated guest positions as rendering. Passengers follow the driver's transform without another movement stream. New arrivals get a roster and the changed parking positions. SQLite retains those positions across Worker hibernation until the last guest leaves. Only parking changes write to this table. Race loans stay separate from the shared fleet.

With `motors:1`, drivers send changes in engine controls and brief effects such as exhaust pops. Only sustained controls survive a late join. Each client gives the current driver priority in a mix of up to three remote vehicles. Distant exhaust and tyre effects stop beyond 85 metres.

With `spectate:1`, clients share changed visual samples at up to 10 Hz when other players are present. The Worker checks their shape and size and forwards detailed action within 110 metres. Seats use a single transition visible across campus. A passenger follows the driver's position for range checks. A shared court has one source for the ball and computer players. Each human supplies their own pose. These samples never award points or move a vehicle.

The campus pairs competitors by course, direction, table or padel court. Match messages go only to the two participants. The Worker runs table tennis and padel (when it announces `padel:1`) from bounded inputs and checks ordered race gates, sprint lanes, speed and time against received positions. Network latency can affect close finishes. Races still rely on client positions, so the boards are for casual competition. Queues and active matches are transient. Disconnects and timeouts release places without awarding a win.

Only the match controllers can record results. The Durable Object creates its SQLite scores table on demand, keeps one row per player and event, and queries the indexed top ten when opened. Wins accumulate and times improve only on faster finishes. A random browser key travels in a private socket message. The server stores its digest alongside the score and temporary guest ID. Neither the key nor digest is sent to other players. A browser profile is not an authenticated account.

## Private player dashboard

Open `/admin` on the multiplayer Worker's HTTPS origin. The dashboard runs independently of the game. Opening it takes no player slot. It shows current and peak attendance, first and last visits, connected time, session counts and the last 14 days of starts in UTC. Each browser profile counts once until all its tabs disconnect. A new visit updates the label, so joining with a blank name replaces the previous one with a guest tag. Two profiles can use the same name at different times. Clearing browser storage or switching devices creates a new profile.

The private sync frame must contain `history:1`. The current title screen discloses the data before online play. Earlier clients, offline sessions, failed logins and site visits never enter the report. The Worker keeps one summary per browser, anonymous daily counts and overall totals in the existing SQLite Durable Object. It keeps the latest display label and a digest of the existing score key. The dashboard receives no keys, digests, chat messages, network addresses, positions or raw movement records. Player summaries persist until removed. Playtime includes pauses while connected. A normal disconnect settles elapsed time. An alarm checkpoints active profiles every five minutes to limit loss on abrupt restarts. No movement callback writes analytics.

### Owner access

The Worker requires the secret `ADMIN_KEY_SHA256` to start tracking and to authorize access. Generate a 32-byte random key encoded in unpadded base64url (43 characters). Store the key privately outside this repository. Set the Worker secret to the lowercase hexadecimal SHA-256 of that exact text without a trailing newline. For rotation, install a fresh digest using Wrangler and keep the new key private. Rotating a key leaves the data intact. Never put either value in the Vercel build or use a query string for authentication.

Only the login page is public. The Worker verifies the bearer credential before calling the Durable Object. The page uses it in memory, clears it on lock or navigation, and locks after 15 minutes of inactivity. Refresh runs every 30 seconds while visible. No browser storage is used for the key.

### Local testing

Use a separate disposable key. Set its digest as `ADMIN_KEY_SHA256` in an ignored root `.dev.vars` before starting the local server. Pass the original key as `CAMPUS_TEST_KEY` to `npm run test:online` to exercise both denied and successful logins against loopback. CI generates this pair from scratch for each run. Use an isolated local database, never production credentials.

## Releases

Pushing to the linked GitHub repository’s main branch updates the Vercel game. The Worker deploys separately. For changes to the shared protocol, keep older clients compatible, deploy the Worker first and verify it before releasing the client. Changes confined to the static game do not need a Worker deployment.

## Deploy

Release the Worker first for username support. The optional `name` query parameter on the WebSocket request is a public display name and may appear in request logs. The Worker validates it, checks for duplicates in the room and sends it with the welcome, initial roster and subsequent joins. Older clients can still use the bare `/campus` endpoint. Chat and departure events use the server-assigned ID. The client looks up names locally and only announces changes after the initial roster.

Vercel serves the game. The Cloudflare Worker handles multiplayer connections, the health check and the private player dashboard. Wrangler assets are enabled only in local development. The Worker uses a SQLite-backed Durable Object with WebSocket hibernation. It needs no external database.

1. Confirm the allowed HTTPS game origin in `wrangler.json`. Run `npm --prefix multiplayer run deploy -- --dry-run` to check the Worker bundle locally.
2. Authorize Wrangler for the intended Cloudflare account and run `npm --prefix multiplayer run deploy`. If prompted for a Workers subdomain, choose a public name. Keep credentials out of source control and the Vercel site.
3. Verify `/health` at the deployed Worker URL. Set the Vercel build variable `CAMPUS_WORKERS_SUBDOMAIN` to the account subdomain only. For example, a Worker at `liverpool-campus-live.example.workers.dev` uses `example`. Rebuild the site. Only the configured game origin will offer the public connection.
4. For a deployment with player history enabled, check that `/admin` opens the sign-in page and rejects an invalid key. Sign in with the owner key and verify the report, then lock the dashboard. A report can be empty until someone joins the updated game.
5. Verify two browsers can join, exchange messages and leave. To disable the public button, remove the variable and redeploy the site. Disabling the Worker itself ends active connections.

The server assigns temporary identities. It accepts movement up to 20 times per second, while ordinary clients send changed poses at most 10 times per second. Chat is limited to 160 characters and one message per second per connection. Common link patterns are filtered. Messages display as plain text. The last 40 lines exist only on each receiving client until muted or disconnected. Reconnecting gives a new guest name.
