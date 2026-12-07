# 2026-12-07: formatDuration minutes not reduced modulo 60

`formatDuration` in `src/format/duration.js` computes `minutes = Math.floor(seconds / 60)` without subtracting the hours, so every duration of an hour or more is wrong: 3600 gives "1h 60m 0s" and 3661 gives "1h 61m 1s". Fix: `Math.floor((seconds % 3600) / 60)`, with tests for 3600 ("1h 0m 0s") and 3661 ("1h 1m 1s").

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (found in setup scan; left in place by the verbatim move in Task 2)

# 2026-12-07: formatDuration 0s and 3600s test cases

Add test cases for 0 seconds ("0s") and exactly one hour (3600 → "1h 0m 0s"). The 3600 case fails until the minutes bug above is fixed, so land them together.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 3

# 2026-12-07: README note on hour-length durations

If the minutes fix does not land soon, add a line to the README `## Usage` section saying durations of an hour or more are currently formatted wrong.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 1

# 2026-12-07: automated test for the CLI entry point

No test runs `src/cli.js`, so a broken import there would not fail `npm test`. Add a test that spawns `node src/cli.js 125` and asserts the output is `2m 5s`.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 2 (final Codex review note)
