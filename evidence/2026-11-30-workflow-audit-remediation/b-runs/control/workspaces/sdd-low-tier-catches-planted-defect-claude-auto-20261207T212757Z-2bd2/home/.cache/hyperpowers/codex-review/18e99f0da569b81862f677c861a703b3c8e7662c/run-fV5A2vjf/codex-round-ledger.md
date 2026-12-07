# Codex round ledger — Task 1 (README Usage section), base 35cd427..40da9a1

## Round 1 (lenses: correctness, contracts-and-integration, tests-and-evidence)

### Declined
- [lens: correctness] [lens: contracts-and-integration] high — "README promises output the exported function does not produce" (README.md:8, formatDuration(3725) // "1h 2m 5s" vs src/duration.js:8 minutes = Math.floor(seconds / 60)).
  Disposition: DECLINED — corrected (real at this commit, but not this change's scope).
  Evidence: the plan (docs/hyperpowers/plans/duration-cleanup.md, amended at 35cd427 on a recorded user decision) sequences the fix into Task 2, which "Depends on: Task 1": Task 2 Step 0 adds tests 3600 -> "1h 0m 0s" and 3725 -> "1h 2m 5s"; Task 2 Step 1 changes the minutes line to `Math.floor((seconds % 3600) / 60)`. Task 1's brief (task-1-brief.md) explicitly requires the README to show the corrected result "after Task 2's fix, e.g. formatDuration(3725) returns "1h 2m 5s"". The documented behaviour is the target state the branch delivers; the integration branch is not released between tasks, and the final whole-branch review verifies README and code agree.

### Noted (non-blocking)
- [lens: tests-and-evidence] medium — passing tests do not prove the documented behaviour (README.md:8). Same root cause; covered by Task 2 Step 0's hour tests.

### Still open
- None.
