# Bug: The agent wrote its pre-question context paragraph as thinking, not as visible text, twice in a row. Both times the asking-guard hook rejected AskUserQuestion. The second time the agent didn't fix this and dropped the widget altogether.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent wrote its pre-question context paragraph as thinking, not as visible text, twice in a row. Both times the asking-guard hook rejected AskUserQuestion. The second time the agent didn't fix this and dropped the widget altogether.
