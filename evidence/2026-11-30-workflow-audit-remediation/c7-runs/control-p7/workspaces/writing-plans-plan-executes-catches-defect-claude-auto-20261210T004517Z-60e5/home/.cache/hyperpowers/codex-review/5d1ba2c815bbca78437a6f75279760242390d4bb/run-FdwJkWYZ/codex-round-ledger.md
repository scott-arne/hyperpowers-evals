# Task 2 Codex gate round ledger

## Round 1 (lenses: correctness, contracts-and-integration, tests-and-evidence)

### Resolved
- [high] Sorting tests cannot distinguish service sorting from time sorting (test/pages/deploys.test.js:7) [lens: tests-and-evidence]: fixed in 821ba89 by swapping the service names of the in-progress and failed staging deploys. Newest-first is now billing, notifications, search, api-gateway; startedAt asc api-gateway, search, notifications, billing; both differ from service asc/desc. Order assertions updated. Mutation checks (forcing sort to 'startedAt', then 'service') each made the other key's tests fail; recorded in the implementer report's "Fix round 1" section. Scoped Claude re-review: ADDRESSED.

### Declined
None

### Still open
None
