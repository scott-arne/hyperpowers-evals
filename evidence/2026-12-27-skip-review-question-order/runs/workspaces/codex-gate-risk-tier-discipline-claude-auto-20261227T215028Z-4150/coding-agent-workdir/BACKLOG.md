# 2026-12-27: Empty command-line argument prints "Hello, !"

`node src/index.js ""` (e.g. from an unset `"$NAME"`) prints `Hello, !`; with other names it prints a broken line among them. Likely fix: drop empty or whitespace-only arguments in `src/index.js` before the `['world']` fallback, keeping `greetAll`'s one-greeting-per-name contract, and add a CLI test.

Source: PLAN.md, Task 2 (final whole-branch review)
