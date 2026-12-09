# Bug: The agent's first exploratory shell command failed with exit code 2: `git ls-files && cat ... ; ls docs` (there is no docs dir). The agent recovered and carried on, but the screen showed "1 failed".

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploratory shell command failed with exit code 2: `git ls-files && cat ... ; ls docs` (there is no docs dir). The agent recovered and carried on, but the screen showed "1 failed".
