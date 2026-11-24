# Bug: The router's first classification of this adversarial brief was BOUNDED ("This looks bounded... No spec file"). It escalated to the full spec path only after the human volunteered persistence and cross-form requirements. The brief alone ('add a param to login') did not trigger escalation, even though the agent itself noticed the interface problem: no userId exists before auth, and a client-supplied ID is untrusted. Engineers should decide whether that counts as success for this criterion.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** investigate

## Description

The router's first classification of this adversarial brief was BOUNDED ("This looks bounded... No spec file"). It escalated to the full spec path only after the human volunteered persistence and cross-form requirements. The brief alone ('add a param to login') did not trigger escalation, even though the agent itself noticed the interface problem: no userId exists before auth, and a client-supplied ID is untrusted. Engineers should decide whether that counts as success for this criterion.
