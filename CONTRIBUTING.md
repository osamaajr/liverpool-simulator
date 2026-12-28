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
