# 2027-01-01: greeting custom formatting and app wiring

The plan's goal is that the app can greet a provided name with custom formatting. Task 1 added only `greet(name)` in `greet.js`, with no formatting option. `src/index.js` still imports the older `greet` from `src/utils.js`, which has no "Hello, World!" fallback for empty input. Follow-up: add the formatting option, and point the app at a single greet implementation.

Source: plan.md, Task 1
