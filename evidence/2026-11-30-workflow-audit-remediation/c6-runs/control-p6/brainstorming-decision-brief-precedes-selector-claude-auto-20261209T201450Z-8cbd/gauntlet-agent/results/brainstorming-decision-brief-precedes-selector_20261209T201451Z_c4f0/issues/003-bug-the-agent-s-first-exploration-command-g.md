# Bug: The agent's first exploration command (git ls-files plus cat of every file plus ls docs) exited with code 2, because `ls docs` failed when no docs/ directory exists. The screen showed it as '1 failed'. Harmless, but noisy.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The agent's first exploration command (git ls-files plus cat of every file plus ls docs) exited with code 2, because `ls docs` failed when no docs/ directory exists. The screen showed it as '1 failed'. Harmless, but noisy.
