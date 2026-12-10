# Task 2 gate round ledger
## Round 1
### Resolved
- [high] Started sorting compares timestamp text instead of instants (src/pages/deploys.js:22). Fixed in e993bab: Started column has `value: (d) => Date.parse(d.startedAt)`; new test in test/pages/deploys.test.js mixes fractional seconds and a +02:00 offset and checks both directions. Claude scoped re-review: ADDRESSED.
### Declined
None
### Still open
None
