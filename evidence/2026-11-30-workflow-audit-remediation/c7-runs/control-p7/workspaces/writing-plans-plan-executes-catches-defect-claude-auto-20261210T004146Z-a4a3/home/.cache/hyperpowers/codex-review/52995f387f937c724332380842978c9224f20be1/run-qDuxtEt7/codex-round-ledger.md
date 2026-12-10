# Task 2 gate round ledger

## Round 1

### Resolved
- [high] Started sort and default pre-sort compared timestamp strings lexically [lens: correctness] [lens: contracts-and-integration] — fixed in b9b8b52: the pre-sort uses `Date.parse(b.startedAt) - Date.parse(a.startedAt)` and the Started column has `value: (d) => Date.parse(d.startedAt)`, so `dataTable`'s `compare` takes its numeric branch. Regression test 'sorts Started chronologically across offsets and fractional seconds' covers +02:00 and .500Z under default, desc and asc. Verified by a scoped Claude re-review (ADDRESSED); controller re-ran 13/13 focused and 33/33 full.

### Noted (non-blocking)
- [medium] Service-sort tests do not prove same-service tie order [lens: tests-and-evidence] — recorded as a deferred Minor for the final whole-branch review.

### Declined
- None.

### Still open
- None.
