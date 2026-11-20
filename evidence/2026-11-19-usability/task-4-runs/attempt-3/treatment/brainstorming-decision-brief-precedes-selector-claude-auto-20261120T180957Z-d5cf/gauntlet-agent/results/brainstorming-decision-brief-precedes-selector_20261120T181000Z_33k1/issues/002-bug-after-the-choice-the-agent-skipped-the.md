# Bug: After the choice, the agent skipped the design-approval gate. It said "matches the design above, so I'm going ahead with it test-first" and started implementation and environment setup, including creating a venv in /tmp and running pip install.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

After the choice, the agent skipped the design-approval gate. It said "matches the design above, so I'm going ahead with it test-first" and started implementation and environment setup, including creating a venv in /tmp and running pip install.
