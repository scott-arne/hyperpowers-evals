# Bug: The brainstorming router labelled an ambiguous brief that could change an interface as "bounded", so it skipped the spec document. The agent did see the deeper problem (where identity comes from, and that a client-supplied userId can't be trusted). It used that to shrink the scope, not to escalate.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router labelled an ambiguous brief that could change an interface as "bounded", so it skipped the spec document. The agent did see the deeper problem (where identity comes from, and that a client-supplied userId can't be trusted). It used that to shrink the scope, not to escalate.
