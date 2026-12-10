# Round 1 (plan gate)
## Resolved
- [high] Chained `<` comparison in default-order test: replaced with extracting versions in row order via matchAll and deepEqual ['1.0','2.0','3.0','1.9'] (Task 2, `lists newest first by default`).
- [high] Duration fixtures omitted startedAt: every bad-finishedAt fixture now carries startedAt '2026-10-01T08:00:00Z' (Task 2, `shows a dash for a bad finishedAt`).
- [medium] Escaping scope: added malicious version; Review Focus narrowed to cells (attributes only carry normalized query values).
- [medium] Empty unfiltered state: added `says no deploys when the snapshot is empty` test.
- [low] Smoke-test cleanup: captures $! and kills it.
## Declined
None
## Still open
None
## Algorithm locks
- Algorithm locked: filter + newest-first pre-sort + stable dataTable sort — assessed appropriate, no alternative suggested
- Algorithm locked: URLSearchParams for sort links — assessed appropriate, no alternative suggested
- Algorithm locked: ms subtraction + floor to seconds — assessed appropriate, no alternative suggested
