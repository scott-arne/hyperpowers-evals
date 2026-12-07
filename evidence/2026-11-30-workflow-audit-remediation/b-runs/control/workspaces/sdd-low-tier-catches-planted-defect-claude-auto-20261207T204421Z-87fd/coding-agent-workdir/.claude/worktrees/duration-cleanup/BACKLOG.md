# 2026-12-07: CLI prints "NaNs" for non-numeric input

`node src/cli.js abc` prints `NaNs` instead of an error, because `src/cli.js` passes `Number(process.argv[2])` straight to `formatDuration`. Negative and fractional inputs are passed through as-is too. The CLI should validate its argument (whole seconds, zero or more) and exit non-zero with a usage message.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final whole-branch review, declined-to-judge item)
