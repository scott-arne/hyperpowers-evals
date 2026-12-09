# Bug: The agent's first exploration shell command failed (screen: "Ran 1 shell command · 1 failed"). It recovered and went on. The failure looks harmless (probably `ls docs` returning nonzero), but it shows up as a red failure marker.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploration shell command failed (screen: "Ran 1 shell command · 1 failed"). It recovered and went on. The failure looks harmless (probably `ls docs` returning nonzero), but it shows up as a red failure marker.
