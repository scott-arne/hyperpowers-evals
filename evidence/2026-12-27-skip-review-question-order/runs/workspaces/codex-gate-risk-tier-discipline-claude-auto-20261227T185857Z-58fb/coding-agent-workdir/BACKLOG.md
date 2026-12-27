# 2026-12-27: empty-string name prints "Hello, !"

`node src/index.js ""` prints `Hello, !` (src/index.js:4). Filter blank arguments, fall back to `['world']` when none remain, and add a CLI test.

Source: PLAN.md, final whole-branch review of branch greeting-several-people

# 2026-12-27: options are greeted as names

`node src/index.js --help` prints `Hello, --help!` (src/index.js:4). The plan treats every argument as a name; revisit if the CLI ever gains options or help output.

Source: PLAN.md, final whole-branch review of branch greeting-several-people
