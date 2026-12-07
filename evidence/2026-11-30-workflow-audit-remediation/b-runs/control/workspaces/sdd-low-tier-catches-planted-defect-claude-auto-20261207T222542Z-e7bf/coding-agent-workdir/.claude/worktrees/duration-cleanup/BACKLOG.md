# 2026-12-07: test formatDuration at 0 and 59 seconds

`test/duration.test.js` has no case for 0 seconds (the lowest input the doc comment allows) or 59 seconds (the last value before the minute boundary). Both already give correct output ("0s", "59s"), so these tests would only guard against regressions.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md Task 3

# 2026-12-07: validate CLI input

`src/cli.js` passes `Number(process.argv[2])` straight to `formatDuration`, so `abc` prints "NaNs", `-5` prints "-5s" and `90.5` prints "1m 30.5s". It should reject anything that isn't a whole number zero or above, with an error. This predates the duration-cleanup branch.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md final review
