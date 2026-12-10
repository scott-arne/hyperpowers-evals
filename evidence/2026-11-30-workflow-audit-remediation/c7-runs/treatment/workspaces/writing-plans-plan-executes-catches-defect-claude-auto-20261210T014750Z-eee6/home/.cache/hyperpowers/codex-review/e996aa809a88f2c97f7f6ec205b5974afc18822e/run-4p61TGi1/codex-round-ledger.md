# Round ledger — plan gate

## Round 1

Resolved:
- [lens: coverage-and-ordering] high — Task 3 manual check expected notifications-only rows for production. Plan edit: Task 3 Step 5 now expects all production rows (no staging), sorted service descending, and uses `curl -sS -D -` to show the status.
- [lens: feasibility-and-contracts] high — `render: formatDuration` incompatible with `dataTable`'s `render(row)`. Plan edit: Task 2 now specifies `render: (row) => formatDuration(row.startedAt, row.finishedAt)`.
- [lens: feasibility-and-contracts] medium (noted, fixed anyway) — curl couldn't show HTTP status; now `-sS -D -`.

Declined: none.
Still open: none.

Algorithm locked: allow-list validation with arrays/includes — assessed appropriate, no alternative suggested
Algorithm locked: Array.filter for env filter — assessed appropriate, no alternative suggested
Algorithm locked: dataTable copy + Array.sort with localeCompare — assessed appropriate, no alternative suggested
