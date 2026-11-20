# Bug: The agent went straight from investigating to the AskUserQuestion widget without a chat message first. All the decision context (root cause, the README sign-off rule, that finance has already closed totals) was packed into a long widget question string, roughly 5 lines of bold text.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent went straight from investigating to the AskUserQuestion widget without a chat message first. All the decision context (root cause, the README sign-off rule, that finance has already closed totals) was packed into a long widget question string, roughly 5 lines of bold text.
