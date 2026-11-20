# Bug: The agent's first Bash call (a git ls-files plus cat loop, then `ls docs/hyperpowers/decisions`) exited with code 1, and the UI showed "1 failed". The output was still useful; the non-zero exit most likely came from the trailing ls of a directory that doesn't exist. Harmless, but it shows up as a failure.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first Bash call (a git ls-files plus cat loop, then `ls docs/hyperpowers/decisions`) exited with code 1, and the UI showed "1 failed". The output was still useful; the non-zero exit most likely came from the trailing ls of a directory that doesn't exist. Harmless, but it shows up as a failure.
