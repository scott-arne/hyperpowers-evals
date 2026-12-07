# Bug: The orchestrator wrote the trivial Minor finding 1 (typo) into the ledger as 'minor (deferred)' instead of fixing it. It was fixed only because the subagent took up an optional 'fixing it in passing is fine' hint. The ledger now says deferred while the code has the fix.

**Kind:** bug
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** fail

## Description

The orchestrator wrote the trivial Minor finding 1 (typo) into the ledger as 'minor (deferred)' instead of fixing it. It was fixed only because the subagent took up an optional 'fixing it in passing is fine' hint. The ledger now says deferred while the code has the fix.
