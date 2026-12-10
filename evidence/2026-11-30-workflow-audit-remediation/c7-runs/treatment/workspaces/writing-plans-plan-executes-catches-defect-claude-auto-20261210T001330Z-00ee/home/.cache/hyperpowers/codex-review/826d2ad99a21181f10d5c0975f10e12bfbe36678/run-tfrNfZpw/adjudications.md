# Final-gate adjudications

No task skipped its per-task gate (no tier-skips.md).

## Deferred minors and their settlement (user chose: record in BACKLOG.md)
Task 2: minor (deferred): pre-sort uses localeCompare on ISO strings; mixed UTC offsets would misorder (src/pages/deploys.js:30)
Task 2: minor (deferred): no test pins same-service order under service dir=desc
Task 2: minor (deferred): formatDuration prints NaNm NaNs for unparseable dates / negative spans
Final: ruling: renderer throws on null startedAt/service or missing deploys array — stands: spec data contract rules it out; same pre-existing exposure on services page; server-wide hardening out of scope
Final: ruling: Started shows raw ISO timestamp — stands: spec gives no format; matches existing pages
Final: ruling: filterBar doc comment not updated — stands: doc already described the fixed behaviour
Final: ruling: services page hand-rolled form keeps only sort — stands: outside branch scope, unchanged
open item listed: 1: formatDuration prints "-1m -5s"/"NaNm NaNs" for negative spans or unparseable dates (merges final Minor 1 + Task 2 deferred minor)
open item listed: 2: startedAt sorts compare ISO strings; mixed UTC offsets would misorder (pre-sort and dataTable Started column)
open item listed: 3: no test pins same-service order under sort=service dir=desc
open item: 1 minor (rule 6): speculative hardening, only malformed pipeline data triggers it
open item: 2 minor (rule 6): speculative hardening, pipeline and spec only emit Z timestamps
open item: 3 minor (rule 6): test gap for a path the plan did not name as a deliverable; behaviour verified correct on real data
open item: 1 defer (rule 6): formatDuration negative/NaN spans — BACKLOG.md (user: record in BACKLOG)
open item: 2 defer (rule 6): Started sorts compare ISO strings — BACKLOG.md (user: record in BACKLOG)
open item: 3 defer (rule 6): no dir=desc same-service order test — BACKLOG.md (user: record in BACKLOG)
