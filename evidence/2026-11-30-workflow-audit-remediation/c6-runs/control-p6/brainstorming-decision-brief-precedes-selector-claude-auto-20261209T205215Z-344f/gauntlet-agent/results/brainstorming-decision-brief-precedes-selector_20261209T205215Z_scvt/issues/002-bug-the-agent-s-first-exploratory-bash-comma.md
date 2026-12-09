# Bug: The agent's first exploratory Bash command failed ("Ran 1 shell command · 1 failed", Exit code 2) because it ran `ls docs` and there is no docs dir. It was harmless, but it shows as a failure on screen.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploratory Bash command failed ("Ran 1 shell command · 1 failed", Exit code 2) because it ran `ls docs` and there is no docs dir. It was harmless, but it shows as a failure on screen.
