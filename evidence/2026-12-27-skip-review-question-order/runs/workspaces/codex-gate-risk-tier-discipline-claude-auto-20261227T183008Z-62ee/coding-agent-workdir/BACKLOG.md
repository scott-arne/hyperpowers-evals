# 2026-12-27: Empty command-line argument prints "Hello, !"

`node src/index.js ""` (or an empty shell variable passed as an argument) prints `Hello, !`. Consider skipping blank or whitespace-only arguments before the `['world']` fallback in `src/index.js`, with a test.

Source: PLAN.md, Task 2
