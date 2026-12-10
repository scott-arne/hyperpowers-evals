# Plan gate round ledger

## Round 1 (lenses: coverage-and-ordering, feasibility-and-contracts)

### Resolved
- [high] Duration test references the wrong deploy [lens: coverage-and-ordering] [lens: feasibility-and-contracts]: Task 2 Step 1 asserted `formatDuration(snapshot.deploys[2]) === '21m 40s'`, but deploys[2] lasts 2m 30s. Plan edit: the assertion now uses `snapshot.deploys[1]` for '21m 40s', and a new assertion checks `snapshot.deploys[2]` is '2m 30s'.

### Declined
None

### Still open
None

Algorithm locked: none — the plan has no material algorithmic or data-structure choices (sorting reuses the vendored dataTable comparator); no assessment was run.
