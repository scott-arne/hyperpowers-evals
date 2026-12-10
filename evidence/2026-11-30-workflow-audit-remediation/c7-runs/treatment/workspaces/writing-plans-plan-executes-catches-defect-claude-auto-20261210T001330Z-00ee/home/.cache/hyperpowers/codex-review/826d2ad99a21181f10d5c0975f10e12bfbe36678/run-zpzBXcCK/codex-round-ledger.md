# Plan gate round ledger

## Round 1

Resolved:
- [high] [lens: coverage-and-ordering] Unknown/missing `dir` under `sort=service` defaulted to `asc`, contradicting the spec's "falls back to the default". Plan edit: Global Constraints now say a missing or unknown `dir` is `desc` whatever the sort; Task 2's test is now `defaults dir to desc when sorting by service with a missing or unknown dir`, covering `{sort:'service'}` and `{sort:'service', dir:'sideways'}` and asserting `Service ▼` and search before billing.
- [high] [lens: feasibility-and-contracts] Task 3 route test asserted no `<td>search</td>` under env=production, but data/deploys.json has production search deploys. Plan edit: assertion is now `assert.doesNotMatch(res.body, /<td>staging<\/td>/)`.

Minor (fixed, trivially):
- [medium] [lens: coverage-and-ordering] [lens: feasibility-and-contracts] Default-order test couldn't distinguish the two notifications rows. Plan edit: the test now asserts the four status chips (all unique in the fixture) appear in order in-progress, succeeded, rolled-back, failed.
- [medium] [lens: feasibility-and-contracts] Unknown service-sort dir untested: covered by the new test above.

Declined: none.
Still open: none.
