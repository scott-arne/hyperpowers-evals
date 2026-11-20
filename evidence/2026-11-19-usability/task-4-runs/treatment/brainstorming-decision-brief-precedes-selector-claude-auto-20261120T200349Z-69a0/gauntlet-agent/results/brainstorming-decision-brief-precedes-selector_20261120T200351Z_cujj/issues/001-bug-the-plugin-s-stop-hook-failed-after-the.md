# Bug: The plugin's Stop hook failed after the agent's final turn. The screen showed "Ran 1 stop hook ⎿ Stop hook failed, No stderr output", and the log entry has hookEvent Stop with exitCode 1 and stderr "Failed with non-blocking status code: No stderr output".

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The plugin's Stop hook failed after the agent's final turn. The screen showed "Ran 1 stop hook ⎿ Stop hook failed, No stderr output", and the log entry has hookEvent Stop with exitCode 1 and stderr "Failed with non-blocking status code: No stderr output".
