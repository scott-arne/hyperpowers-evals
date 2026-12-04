# 2026-12-04: CLI input validation

`src/cli.js` passes its argument straight to `formatDuration` with no validation: `node src/cli.js abc` prints "NaNs", `-5` prints "-5s", and `1.5` prints "1.5s". The documented contract is whole seconds, zero or more. Decide the error behavior (message, exit code) and validate the input.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final review, set aside as pre-existing)
