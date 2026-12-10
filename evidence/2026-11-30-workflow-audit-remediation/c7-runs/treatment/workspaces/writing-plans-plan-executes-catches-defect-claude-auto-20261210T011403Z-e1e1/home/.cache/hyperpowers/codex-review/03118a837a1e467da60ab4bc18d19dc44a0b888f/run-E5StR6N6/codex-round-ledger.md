# Plan gate round ledger

## Round 1
Resolved:
- [lens: coverage-and-ordering] high — service-sort tie-order test could not catch a missing pre-sort. Fixture reordered so the older notifications row (d-0, 0.9.3) precedes the newer (d-2, 0.9.4) and rows are out of startedAt order; the `running` assertion now uses deploys[2]. Plan Task 2 fixture block.
- [lens: feasibility-and-contracts] high — render entries were written as immediate expressions. Task 2 Step 3 now specifies `render: (d) => ...` callbacks and cites src/ui/table.js:7-10.
Minor (noted, also fixed):
- [lens: feasibility-and-contracts] low — unknown status untested. Added test 'gives an unknown status a muted chip'.
Declined: none. Still open: none.
Algorithm Assessment: not requested (no material algorithmic choices).
