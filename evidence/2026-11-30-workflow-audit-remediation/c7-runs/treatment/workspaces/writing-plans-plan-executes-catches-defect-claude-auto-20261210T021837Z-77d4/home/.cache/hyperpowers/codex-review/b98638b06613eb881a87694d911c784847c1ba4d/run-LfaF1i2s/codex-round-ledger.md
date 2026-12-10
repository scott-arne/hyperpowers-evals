# Plan gate round ledger

## Round 1
Resolved:
- [high] Production-filter server test contradicts the fixture (Task 3, plan line 189) [lens: coverage-and-ordering] [lens: feasibility-and-contracts]. Confirmed: data/deploys.json lines 11 and 13 are production search deploys. Fixed by asserting `<td>staging</td>` and `<td>1.23.0-rc.1</td>` are absent instead.
Declined: none
Still open: none
Algorithm locked: stable newest-first pre-sort + dataTable stable service sort — assessed appropriate, no alternative suggested
Algorithm locked: array filter by environment — assessed appropriate, no alternative suggested
Algorithm locked: constant status-to-tone lookup — assessed appropriate, no alternative suggested
Algorithm locked: timestamp subtraction, whole seconds, unbounded minutes — assessed appropriate, no alternative suggested
