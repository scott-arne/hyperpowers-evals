# Task 2 gate round ledger

## Round 1
Resolved:
- [high] Started sorting compares timestamp text instead of instants (src/pages/deploys.js:35) — fixed in commit 964cd7c: the Started column now has `value: (d) => Date.parse(d.startedAt)`, so src/ui/table.js compares numbers; new test `sorts started by instant, not by timestamp text` (test/pages/deploys.test.js:61-78) covers fractional seconds and a +02:00 offset in ascending, descending and default order. Scoped Claude re-review: ADDRESSED.
Noted (medium, same finding from the correctness lens): resolved by the same fix.
Declined: none
Still open: none
