# Plan gate round ledger

## Round 1

Resolved:
- "Task 2 omits promised version-escaping coverage" / "Required version-escaping regression is not tested" (same finding, both lenses): Task 2's `escapes snapshot text` test now sets `version: '<i>1</i>'` and asserts `&lt;i&gt;1&lt;\/i&gt;`; Task 2's behaviour list now states that Service, Version, Environment, Started and Author cells show escaped text.

Declined: none
Still open: none

Algorithm locked: stable newest-first pre-sort then dataTable sort — assessed appropriate, no alternative suggested
Algorithm locked: linear env filter and object status-tone lookup — assessed appropriate, no alternative suggested
Algorithm locked: Date.parse numeric Started sort — assessed appropriate, no alternative suggested
