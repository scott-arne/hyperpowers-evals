# 2026-12-07: CLI accepts blank and hex arguments

`src/cli.js` coerces its argument with `Number()` before validating it. As a result, an empty or whitespace-only argument (`node src/cli.js ""`) is treated as 0 and prints "0s" with exit 0. Hex strings such as `0x10` are also accepted and print "16s". The fix is to validate the raw string, for example with `/^\d+$/`, before converting it, and to add a CLI test.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final review, Codex late item)
