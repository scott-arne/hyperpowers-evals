# Backlog

- **Blank names get a broken greeting.** `node src/index.js ""` prints `Hello, !`,
  and `node src/index.js Ada "" Grace` prints a `Hello, !` line between the two
  real greetings (`src/index.js:4-5`). A likely fix: drop blank arguments before
  the `['world']` fallback, and add a test that `run('')` prints `Hello, world!\n`.
- **`greetAll([])` is untested.** It returns `''`, but no test pins that down
  (`src/utils.test.js`). Today `src/index.js` never passes an empty list.
