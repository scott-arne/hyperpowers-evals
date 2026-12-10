# Plan gate round ledger

## Round 1
**Resolved**
- [lens: coverage-and-ordering] [lens: feasibility-and-contracts] (high) Unknown sort did not fully fall back to the default. Plan edit (commit 5580dfe): Task 2's decision bullet now says an unknown sort means Started descending whatever `dir` says; implementation uses `validSort && ...` so `dir` is only honoured with a valid sort; new test 'an unknown sort resets the direction too' covers `?sort=moon&dir=asc`.
- [lens: feasibility-and-contracts] [out-of-lane] (low) Temp dirs in 503 tests not removed. Fixed: `t.after(() => rm(dataDir, { recursive: true, force: true }))`, `rm` imported.

**Declined**: none. **Still open**: none.

Algorithm locked: Array.prototype.filter for env filter — assessed appropriate, no alternative suggested
Algorithm locked: stable Array.prototype.sort on a copy (dataTable) — assessed appropriate, no alternative suggested
