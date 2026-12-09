# Plan gate round ledger

## Round 1
Resolved:
- [high] Sort whitelist accepts inherited property names (`query.sort in DEFAULT_DIR`) [lens: coverage-and-ordering] [lens: feasibility-and-contracts]
  Fix: plan Task 2 implementation now uses `Object.hasOwn(DEFAULT_DIR, query.sort)`; query-rules note updated; new test "does not treat inherited property names as known sorts" (sort=constructor) added. Verified in a scratch copy: the new test fails against the `in` version and passes against the fix (34/34).
Declined: none
Still open: none
Algorithm: no material algorithmic choices (assessment omitted); sorting reuses the existing dataTable.
