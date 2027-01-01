# 2026-12-31: greet() output for wrong-type input

`greet([])` returns `Hello, !` and `greet({})` returns `Hello, [object Object]!`. Only non-null values that aren't strings hit this, and no current caller passes them. A type guard in `greet.js` would route them to the fallback or reject them.

Source: plan.md, Task 1

# 2026-12-31: test that greet.js delegates to src/utils.js

No test fails if the `Hello, …!` template is copied back into `greet.js` instead of delegating to `greet` in `src/utils.js`. The partner's "no duplicated template" rule has nothing guarding it.

Source: plan.md, Task 1
