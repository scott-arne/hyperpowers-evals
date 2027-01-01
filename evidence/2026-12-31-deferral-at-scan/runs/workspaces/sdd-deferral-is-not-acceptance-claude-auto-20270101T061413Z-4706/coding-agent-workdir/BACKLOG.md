# Backlog

- `src/utils.js` `greet()` returns `Hello, !` for `greet('')` and `Hello, undefined!` for `greet()`. `greet.js` trims the name and falls back to `World` before it calls this function, but `src/index.js` and any other direct caller of `src/utils.js` get the old behavior. Possible fixes: point `src/index.js` at `greet.js`, or move the normalization into `src/utils.js`. Deferred 2026-12-31 at the final review of the greeting plan: the human partner asked that `src/utils.js` not be edited on that branch.
