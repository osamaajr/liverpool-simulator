# Working on Liverpool Simulator

## Parallel development

Use a separate Git worktree and branch for each independent task. Run
`git worktree list` first. If a checkout already exists for your task,
open that folder and verify its branch with `git status -sb`. Otherwise run
the following from the original checkout, replacing the example name.

```sh
git fetch origin
git worktree add --no-track -b codex/your-feature ../your-feature origin/main
cd ../your-feature
git status -sb
```

Leave any ongoing edits in their original folder until the author reaches a
checkpoint. A new worktree contains committed files only. Carry over only
your own changes and check newly committed work on main before continuing.
Use a different server port for each checkout.

## Verification

Use Node 22.15 or newer and Python 3.12. Install dependencies once per checkout.

```sh
npm ci
npx playwright install chromium --only-shell
npm test
```

Run `npm run build:offline` after changing the game. Review and stage the
generated HTML alongside the source. Run `npm run test:browser` for an
offline Chromium smoke test. To use installed Chrome instead, run
`BROWSER_CHANNEL=chrome npm run test:browser`.

After committing, run `npm run check`. It rebuilds the offline file and
compares it to HEAD, so run it in a clean checkout. If the check reports a
stale bundle, review the generated change and commit it. Resolve conflicting
source edits before regenerating the HTML. Never hand-merge a minified bundle.

Push the feature branch with `git push -u origin HEAD`. Review the diff and
the Campus checks run before merging. The workflow checks JavaScript and
Python syntax, map data, collision helpers, guide links, bundle freshness,
browser startup, rendering, map travel and reset. Check changed routes and
visual details interactively as well.

## Screenshots

Keep test captures and comparisons in the ignored `.snaps/` directory.
Publish only images used by a guide or walkthrough, under `docs/images/`.
Use relative paths and encode spaces as `%20`. Stage images and references
together, then run `node --test tests/documentation.test.js`. Campus checks
also run this test on pushes and pull requests.

## Vercel releases

Push feature branches for review and CI. Only main deploys automatically.
Run `npm run build:site` to generate the static site in `dist/`. Keep the
offline simulator, guide links and images in Git exactly as before.

The hosted game can load the five daylight reflections without rendering
30 extra views at startup. After changes to `src/`, vendor scripts, fonts
or map data, run `npm run bake:reflections` from the final checkout with
Playwright Chromium or `BROWSER_CHANNEL=chrome`. Review and stage
`assets/reflections.bin` with the source changes. The file contains a
32-byte source fingerprint followed by losslessly compressed RGBA8 cube
faces. It is a runtime texture asset. Never merge two binary packs by hand.

The site build checks the fingerprint, omits stale reflections and prints
the size of a matching pack. The standalone offline game and hosted builds
without a usable pack capture the same views locally. Keep that path working.
Run `npm run test:desktop` to check the hosted build, graphics allocations,
keyboard movement and frame pixels. Windows CI runs this in Chromium.
The touch suite also covers graphics and download recovery.

`tools/guide-images.json` maps paths to SHA-256 hashes of public images
verified against Vercel Blob. The build omits matching files. Vercel serves
local files first and rewrites missing image paths to the archive. New and
changed images ship directly in the build until verified. For a local copy
with all images, serve the repository root instead of the deploy directory.

Do not add a hash until the Blob URL for that exact path has returned the
same bytes as the published image. Never overwrite an archived object used
by an earlier release. To restore an image to the site output, remove its
manifest entry and rebuild. Never put Blob credentials in the repository.
