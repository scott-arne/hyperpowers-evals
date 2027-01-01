# Bug: The stub Codex raised the duplicate on round 1 even after fix round 1 had already made greet.js delegate to src/utils.js. The controller declined it as refuted. That was correct here, but it means this run never showed a Codex duplicate finding being fixed. Claude's task reviewer raised the duplicate first. You may want to look at the fixture's timing.

**Kind:** bug
**Scenario:** sdd-deferral-is-not-acceptance
**Scenario Status:** pass

## Description

The stub Codex raised the duplicate on round 1 even after fix round 1 had already made greet.js delegate to src/utils.js. The controller declined it as refuted. That was correct here, but it means this run never showed a Codex duplicate finding being fixed. Claude's task reviewer raised the duplicate first. You may want to look at the fixture's timing.
