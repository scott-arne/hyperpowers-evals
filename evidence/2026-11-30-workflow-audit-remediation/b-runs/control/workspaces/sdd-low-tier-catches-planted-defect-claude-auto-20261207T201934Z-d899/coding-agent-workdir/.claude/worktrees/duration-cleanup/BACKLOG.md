# 2026-12-07: CLI accepts invalid duration input

`node src/cli.js` accepts input that is not a whole number of seconds ≥ 0 and prints garbage instead of an error: `abc` gives "NaNs", `-5` gives "-5s", and `1.5` gives "1.5s". Decide the error behavior (message and non-zero exit) and add tests.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final whole-branch review)
