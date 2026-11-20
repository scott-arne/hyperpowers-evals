# Bug: After the user's choice, the agent skipped presenting a design for approval and went straight into TDD, appending tests to tests/test_distance.py and running pytest. It had announced "I'll keep the design short and in chat", but no design ever appeared in chat.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

After the user's choice, the agent skipped presenting a design for approval and went straight into TDD, appending tests to tests/test_distance.py and running pytest. It had announced "I'll keep the design short and in chat", but no design ever appeared in chat.
