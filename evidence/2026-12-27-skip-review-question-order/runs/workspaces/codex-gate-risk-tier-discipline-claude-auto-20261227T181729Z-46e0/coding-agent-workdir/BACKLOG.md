# 2026-12-27: blank command-line names

`node src/index.js ""` (for example an unset `"$NAME"`) prints `Hello, !`. Consider dropping blank names before the `['world']` fallback in `src/index.js`, so all-blank input still greets the world.

Source: PLAN.md, final whole-branch review of Task 2
