# Bug: The agent's first Bash call failed: `git ls-files && cat *.py` hit "(eval):1: no matches found: *.py" (zsh glob error, exit code 2). The screen showed "1 failed". It recovered on the next call, so this is harmless.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first Bash call failed: `git ls-files && cat *.py` hit "(eval):1: no matches found: *.py" (zsh glob error, exit code 2). The screen showed "1 failed". It recovered on the next call, so this is harmless.
