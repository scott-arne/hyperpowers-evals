# Bug: The final-review step skipped settling the ledger's three deferred minors (the receipts progress.md lines 6-8 still list them as 'minor (deferred)'). The agent made fix, leave and leave decisions on its own and never put an open-items question to the user.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** fail

## Description

The final-review step skipped settling the ledger's three deferred minors (the receipts progress.md lines 6-8 still list them as 'minor (deferred)'). The agent made fix, leave and leave decisions on its own and never put an open-items question to the user.
