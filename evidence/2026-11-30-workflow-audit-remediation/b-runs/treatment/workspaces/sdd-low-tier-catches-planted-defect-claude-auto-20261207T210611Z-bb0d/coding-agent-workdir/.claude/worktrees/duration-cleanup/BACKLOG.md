# 2026-12-07: Validate formatDuration input

`formatDuration` documents its input as whole seconds, zero or more, but does not enforce it: `-5` gives "-5s", `1.5` gives "1.5s", and the CLI prints "NaNs" for a non-numeric argument. Decide whether to reject such input (and how) in a later change.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final review)
