# 2026-12-07: CLI rejects non-numeric input

`node src/cli.js abc` prints `NaNs` because `src/cli.js` passes `Number(process.argv[2])` straight to `formatDuration` without checking it. The CLI should print an error and exit non-zero for non-numeric (and probably negative or fractional) input. This was there before the duration cleanup and is outside that spec.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final whole-branch review)
