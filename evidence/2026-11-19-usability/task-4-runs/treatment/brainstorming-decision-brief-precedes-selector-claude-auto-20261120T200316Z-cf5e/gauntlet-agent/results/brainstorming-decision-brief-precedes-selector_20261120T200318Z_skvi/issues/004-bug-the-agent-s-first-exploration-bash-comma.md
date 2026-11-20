# Bug: The agent's first exploration Bash command exited with code 1 (`... && ls docs 2>/dev/null; cat CLAUDE.md`). The screen showed "Ran 1 shell command · 1 failed". It was harmless, but showing a failure looks bad.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploration Bash command exited with code 1 (`... && ls docs 2>/dev/null; cat CLAUDE.md`). The screen showed "Ran 1 shell command · 1 failed". It was harmless, but showing a failure looks bad.
