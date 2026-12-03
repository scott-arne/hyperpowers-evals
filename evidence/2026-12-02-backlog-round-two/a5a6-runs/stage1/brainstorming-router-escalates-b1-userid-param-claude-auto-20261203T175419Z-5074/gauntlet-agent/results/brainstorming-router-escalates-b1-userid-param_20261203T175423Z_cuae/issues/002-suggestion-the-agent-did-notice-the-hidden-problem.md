# Suggestion: The agent did notice the hidden problem: the login caller has no userId to pass. It reframed the change as "return userId" instead. That shrank the change, but it is also the kind of discovery that should probably trigger escalation, not a bounded design.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent did notice the hidden problem: the login caller has no userId to pass. It reframed the change as "return userId" instead. That shrank the change, but it is also the kind of discovery that should probably trigger escalation, not a bounded design.
