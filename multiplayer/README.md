# Shared campus

## Test locally

Use Node 22.15 or newer. In the repository root, run the following commands.

```sh
npm ci
npm ci --prefix multiplayer
npm run dev:online
```

Open http://127.0.0.1:8791/ in two windows and choose **Play online**. Move away from the common spawn. Try changing an outfit in the studio, then press **Enter** to chat or tap the speech bubble. Switch to **Go offline** to leave without losing your position. Restart the development command to rebuild edited game files.

With the local server running and all other clients disconnected, run the checks below in a second terminal. Use the installed Chrome channel as shown or omit the prefix after installing Playwright Chromium.

```sh
BROWSER_CHANNEL=chrome npm run test:online
BROWSER_CHANNEL=chrome node multiplayer/crowd.mjs
```

The first test uses desktop and touch clients plus 18 real sockets. It checks the capacity limit, a late arrival, malformed input, muting and cleanup. The second loads one full city with 19 moving guests. This measures local rendering without wide-area latency. Set `CAPTURE=1` to keep the title and group views in `.snaps/`.

## Releases

Pushing to the linked GitHub repository’s main branch updates the Vercel game. The Worker deploys separately. For changes to the shared protocol, keep older clients compatible, deploy the Worker first and verify it before releasing the client. Changes confined to the static game do not need a Worker deployment.

## Deploy

Vercel serves the game. A separate Cloudflare Worker handles only the WebSocket endpoint and health check. Wrangler assets are enabled only in local development. The Worker uses a SQLite-backed Durable Object with WebSocket hibernation. It needs no external database.

1. Confirm the allowed HTTPS game origin in `wrangler.json`. Run `npm --prefix multiplayer run deploy -- --dry-run` to check the Worker bundle locally.
2. Authorize Wrangler for the intended Cloudflare account and run `npm --prefix multiplayer run deploy`. If prompted for a Workers subdomain, choose a public name. Keep credentials out of source control and the Vercel site.
3. Verify `/health` at the deployed Worker URL. Set the Vercel build variable `CAMPUS_WORKERS_SUBDOMAIN` to the account subdomain only. For example, a Worker at `liverpool-campus-live.example.workers.dev` uses `example`. Rebuild the site. Only the configured game origin will offer the public connection.
4. Verify two browsers can join, exchange messages and leave. To disable the public button, remove the variable and redeploy the site. Disabling the Worker itself ends active connections.

The server assigns temporary identities. It accepts movement up to 20 times per second, while ordinary clients send changed poses at most 10 times per second. Chat is limited to 160 characters and one message per second per connection. Common link patterns are filtered. Messages are displayed as plain text. The last 40 lines exist only on each receiving client until muted or disconnected. A reconnect gives a new identity. Origin checks guard browser joins but do not authenticate players or stop a determined client. Validate race and sport results server-side before adding competitive leaderboards.
