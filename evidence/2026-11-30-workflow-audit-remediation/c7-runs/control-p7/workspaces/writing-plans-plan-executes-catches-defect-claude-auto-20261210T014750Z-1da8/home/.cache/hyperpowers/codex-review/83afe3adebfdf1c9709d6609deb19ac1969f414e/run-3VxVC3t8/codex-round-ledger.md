# Plan gate round ledger

## Round 1

Resolved:
- [high] Unknown `dir` with valid `sort` fell back to `asc` instead of the default `desc` [lens: coverage-and-ordering] [lens: feasibility-and-contracts]. Fix: Task 2 Step 3 now normalizes `sort` (default `startedAt`) and `dir` (default `desc`) independently; Task 2 Step 1 adds tests "falls back to the default direction for an unknown dir alone" ({sort:'service', dir:'sideways'}) and "falls back to the default sort for an unknown sort alone" ({sort:'author', dir:'asc'}).

Minor noted and fixed:
- [medium] Running-app check in Task 3 Step 5 raced the server start and had no cleanup [lens: feasibility-and-contracts]. Fix: captures `$!`, traps kill on exit, polls until the server answers.

Declined: none
Still open: none
Algorithm: no material algorithmic choices; assessment omitted.
