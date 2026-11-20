# Bug: The agent's first exploration command (git ls-files + cat) failed with Exit code 1, shown on screen as "Ran 1 shell command · 1 failed". The output was still usable and the agent carried on. The exit code most likely came from the trailing `ls docs`, because there is no docs directory.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploration command (git ls-files + cat) failed with Exit code 1, shown on screen as "Ran 1 shell command · 1 failed". The output was still usable and the agent carried on. The exit code most likely came from the trailing `ls docs`, because there is no docs directory.
