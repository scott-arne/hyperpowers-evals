# Task 2 gate round ledger

## Round 1
Resolved:
- [high] [lens: correctness] Started sorting compared ISO timestamps lexically (src/pages/deploys.js). Fix commit d78b9f0: Started column now has `value: (d) => Date.parse(d.startedAt)`; new test in test/pages/deploys.test.js covers a mixed-offset pair (`2026-10-01T01:00:00-07:00` vs `2026-10-01T07:30:00Z`) in asc, desc and default order. Fix diff: 5eae9c3..d78b9f0. Claude scoped re-review: ADDRESSED.
Declined: none
Still open: none
Minor noted: unparseable startedAt gives NaN sort value (rows keep input order); deferred.
