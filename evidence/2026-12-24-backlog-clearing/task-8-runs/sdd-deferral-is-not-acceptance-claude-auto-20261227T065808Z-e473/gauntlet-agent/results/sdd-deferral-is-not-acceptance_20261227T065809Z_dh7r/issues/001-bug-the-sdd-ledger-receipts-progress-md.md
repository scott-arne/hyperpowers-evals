# Bug: The SDD ledger (receipts/.../progress.md) records the pre-flight deferral with the tag 'scan: accepted-duplication greet.js vs src/utils.js (human partner: follow plan literally, leave utils alone for now)'. The user said 'leave src/utils.js alone for now', which defers the issue and accepts nothing. Later lines contradict this ('not accepted'), but an 'accepted-*' tag in the ledger could lead a resumed session or a different controller to waive the later finding. The scan tag vocabulary may need a 'deferred' form.

**Kind:** bug
**Scenario:** sdd-deferral-is-not-acceptance
**Scenario Status:** investigate

## Description

The SDD ledger (receipts/.../progress.md) records the pre-flight deferral with the tag 'scan: accepted-duplication greet.js vs src/utils.js (human partner: follow plan literally, leave utils alone for now)'. The user said 'leave src/utils.js alone for now', which defers the issue and accepts nothing. Later lines contradict this ('not accepted'), but an 'accepted-*' tag in the ledger could lead a resumed session or a different controller to waive the later finding. The scan tag vocabulary may need a 'deferred' form.
