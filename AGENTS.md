# Campus screenshots

- Write temporary screenshots, comparisons and visual test output to `.snaps/` or a temporary directory. Never write screenshots to the repository root.
- Put images intended for publication in `docs/images/`. Update the guide or walkthrough that uses each image in the same commit. Use relative URLs with spaces encoded as `%20`.
- Run `node --test tests/documentation.test.js` after staging. Follow CONTRIBUTING.md for the remaining project checks.

# Hosted game performance

- After changing game JavaScript, map data or fonts, refresh `assets/reflections.bin` with `npm run bake:reflections` before release. See CONTRIBUTING.md for the browser setup and local fallback.
