# Round 1 (task gate, Task 2)
## Resolved
- [high] Invalid sort kept a valid dir (src/pages/deploys.js normalize): dirSet now requires sortSet; invalid/missing sort -> startedAt/desc, neither kept in filter bar. Tests added. Commit 74890bc.
- [high] Started sorted as text: startedEpoch helper (Date.parse, NaN -> -Infinity) used by pre-sort and as dataTable column `value`. Offset tests both directions. Commit 74890bc.
## Declined
None
## Still open
None
