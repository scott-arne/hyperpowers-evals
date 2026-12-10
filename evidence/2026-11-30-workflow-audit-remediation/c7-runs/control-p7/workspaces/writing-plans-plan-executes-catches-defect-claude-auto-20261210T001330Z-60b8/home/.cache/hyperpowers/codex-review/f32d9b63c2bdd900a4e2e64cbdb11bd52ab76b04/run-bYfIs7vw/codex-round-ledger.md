# Plan gate round ledger

## Round 1

### Resolved
- [high] Switching back to Started uses ascending instead of its declared default. [lens: coverage-and-ordering] [lens: feasibility-and-contracts]
  Confirmed at src/ui/table.js:50 (`next = active && sort.dir === 'asc' ? 'desc' : 'asc'`). Plan edit in Task 2: `sortHref` now sets `dir` to `key === sort ? nextDir : DEFAULT_DIR[key]`; the behaviour-decisions list states the rule; new test 'switching to Started from another sort starts newest first' asserts the Started link is `dir=desc` and the active Service link flips to `dir=desc` when rendering `{ sort: 'service', dir: 'asc' }`.

### Declined
None

### Still open
None

Algorithm locked: dataTable's built-in stable sort over at most 50 rows — no material algorithmic choice; assessment not run.
