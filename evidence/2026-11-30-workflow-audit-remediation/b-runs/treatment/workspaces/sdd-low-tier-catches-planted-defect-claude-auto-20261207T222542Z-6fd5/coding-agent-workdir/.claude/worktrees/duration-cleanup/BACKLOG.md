# 2026-12-07: CLI input validation

`src/cli.js` passes `Number(process.argv[2])` straight to `formatDuration`, so invalid input prints misleading output (`abc` -> "NaNs", `-65` -> "-5s", `-3661` -> "-1s"). Validate that the argument is a whole number >= 0; otherwise print a usage message and exit non-zero. Pre-existing; found in the duration-cleanup final review.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final review)

# 2026-12-07: Direct test of src/format/duration.js

No test imports `formatDuration` from `src/format/duration.js` directly; it is covered only through the `src/duration.js` re-export and `src/cli.js`. Add a one-line direct-import test.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 2

# 2026-12-07: Zero-seconds test

Add a test that `formatDuration(0)` returns "0s" (it does today; not pinned by a test). Consider also 3600 -> "1h 0m 0s".

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 3
