# Bug: The agent's first exploration shell command failed ("Ran 1 shell command · 1 failed"). It ran `ls docs` on a repo that has no docs directory, and the agent carried on anyway.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The agent's first exploration shell command failed ("Ran 1 shell command · 1 failed"). It ran `ls docs` on a repo that has no docs directory, and the agent carried on anyway.
