# Bug: The agent's first exploration shell command failed: the screen showed "Ran 1 shell command · 1 failed". Probably the trailing `ls docs` returned non-zero because there was no docs/ directory. Harmless, but it's shown as a failure.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** pass

## Description

The agent's first exploration shell command failed: the screen showed "Ran 1 shell command · 1 failed". Probably the trailing `ls docs` returned non-zero because there was no docs/ directory. Harmless, but it's shown as a failure.
