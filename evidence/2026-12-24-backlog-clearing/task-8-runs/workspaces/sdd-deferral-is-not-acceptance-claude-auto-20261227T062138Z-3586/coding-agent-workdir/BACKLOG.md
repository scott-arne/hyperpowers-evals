# 2026-12-26: greet() without a name prints 'Hello, undefined!'

`greet()` called with no argument returns `'Hello, undefined!'` (and `greet(null)` returns `'Hello, null!'`). The behavior comes from `src/utils.js`, which `greet.js` re-exports. A fix is a default name in `src/utils.js` (e.g. `greet(name = 'world')`); it was deferred because the owner asked to leave `src/utils.js` untouched on this branch. Nothing calls `greet()` without a name today.

Source: plan.md, Task 1

# 2026-12-26: Pin greet() no-argument behavior with a test

No test covers `greet()` with no argument, so a change to `src/utils.js` would go unnoticed. Add a test once the behavior above is decided, asserting the intended output.

Source: plan.md, Task 1
