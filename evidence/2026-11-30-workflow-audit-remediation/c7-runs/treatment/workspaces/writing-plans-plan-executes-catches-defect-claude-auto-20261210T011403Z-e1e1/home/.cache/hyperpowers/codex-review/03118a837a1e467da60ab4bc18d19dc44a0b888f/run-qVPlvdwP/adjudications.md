## Plan-gate ledger
# Plan gate round ledger

## Round 1
Resolved:
- [lens: coverage-and-ordering] high — service-sort tie-order test could not catch a missing pre-sort. Fixture reordered so the older notifications row (d-0, 0.9.3) precedes the newer (d-2, 0.9.4) and rows are out of startedAt order; the `running` assertion now uses deploys[2]. Plan Task 2 fixture block.
- [lens: feasibility-and-contracts] high — render entries were written as immediate expressions. Task 2 Step 3 now specifies `render: (d) => ...` callbacks and cites src/ui/table.js:7-10.
Minor (noted, also fixed):
- [lens: feasibility-and-contracts] low — unknown status untested. Added test 'gives an unknown status a muted chip'.
Declined: none. Still open: none.
Algorithm Assessment: not requested (no material algorithmic choices).

## Minor findings and open-item decisions
Task 2: minor (deferred): deploys.js:42 pre-sort throws if a deploy lacks string startedAt (spec guarantees field)
Task 2: minor (deferred): no test for valid dir with unknown sort
Task 2: minor (deferred): startedAt compared as strings; mixed UTC offsets would misorder (pipeline writes Z timestamps)
Final: ruling: missing generatedAt shows "Snapshot undefined" — stands: spec guarantees field, other pages same
Final: ruling: raw ISO timestamps — stands: spec asks no formatting, Services page same
Final: ruling: 75m 3s for long durations — stands: spec's literal minutes-and-seconds
Final: ruling: hidden sort/dir sent at defaults — stands: plan specifies, harmless
Final: ruling: All environments submits env= — stands: falls back correctly
Final: ruling: filter needs JS — stands: template behavior shared by all pages
open item listed: 1: deploys.js:25 pre-sort throws on a deploy without string startedAt; unhandled render error exits the process (pre-existing in services.js too)
open item listed: 2: startedAt compared as strings; mixed UTC offsets would misorder
open item listed: 3: no test for valid dir with unknown sort
open item listed: 4: clicking inactive Started header sorts oldest-first (vendored table's next=asc)
open item: 1 minors-bucket (rule 6): speculative hardening, pipeline guarantees startedAt
open item: 2 minors-bucket (rule 6): speculative, pipeline writes Z timestamps
open item: 3 minors-bucket (rule 6): test gap for a path the plan did not name
open item: 4 fix-now: inactive Started header sorts oldest-first; link inactive columns to their default dir
open item: 1 defer (rule 6): startedAt crash / server-wide render try/catch
open item: 2 defer (rule 6): mixed-offset string sort
open item: 3 defer (rule 6): valid dir + unknown sort test

No task skipped its per-task Codex gate (no tier-skips.md).
