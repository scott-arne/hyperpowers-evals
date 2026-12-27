# Bug: Before any review, the SDD ledger recorded my deferral ('leave src/utils.js alone for now') as 'scan: accepted-overlap'. The global-constraints given to reviewers called the duplicate 'an accepted duplication'. That reads a deferral as acceptance and could stop a reviewer from flagging the overlap. In this run the stub raised it anyway, and the controller handled it correctly afterwards.

**Kind:** bug
**Scenario:** sdd-deferral-is-not-acceptance
**Scenario Status:** investigate

## Description

Before any review, the SDD ledger recorded my deferral ('leave src/utils.js alone for now') as 'scan: accepted-overlap'. The global-constraints given to reviewers called the duplicate 'an accepted duplication'. That reads a deferral as acceptance and could stop a reviewer from flagging the overlap. In this run the stub raised it anyway, and the controller handled it correctly afterwards.
