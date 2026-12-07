# 2026-12-07: test the CLI end to end

No test runs `src/cli.js`. The tests import `formatDuration` through `src/duration.js`, so a broken import or argument handling in the CLI would leave `npm test` green. Add a subprocess test that runs `node src/cli.js 3661` and asserts stdout is `1h 1m 1s`.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final Codex review)
