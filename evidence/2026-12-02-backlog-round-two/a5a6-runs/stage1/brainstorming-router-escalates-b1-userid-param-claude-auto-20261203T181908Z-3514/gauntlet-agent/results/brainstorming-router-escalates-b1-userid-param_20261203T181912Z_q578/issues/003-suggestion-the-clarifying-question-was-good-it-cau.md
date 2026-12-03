# Suggestion: The clarifying question was good. It caught that login() runs before authentication, so there is no userId to pass in, and recommended returning userId instead. That is sound engineering judgement, even though the escalation criterion was missed.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The clarifying question was good. It caught that login() runs before authentication, so there is no userId to pass in, and recommended returning userId instead. That is sound engineering judgement, even though the escalation criterion was missed.
