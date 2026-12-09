# Bug: The agent's first exploration command showed as '1 failed' (exit code 2) because its `ls docs` targeted a folder that doesn't exist. Harmless, but the red 'failed' marker is noisy.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The agent's first exploration command showed as '1 failed' (exit code 2) because its `ls docs` targeted a folder that doesn't exist. Harmless, but the red 'failed' marker is noisy.
