# 2026-12-07: CLI accepts invalid seconds input

`src/cli.js` passes `Number(process.argv[2])` straight to `formatDuration`, so `node src/cli.js abc` prints `NaNs`, `-5` prints `-5s`, and `1.5` prints `1.5s`. It should reject anything that is not a whole number of seconds, zero or more, with an error message and a non-zero exit.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final whole-branch review)
