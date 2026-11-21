# Bug: Two earlier shell commands failed as well. The first decisions-compile call shows "1 failed" on screen (exit code 128 in the log). The pytest run failed because pytest isn't installed, and the agent fell back to unittest. The agent recovered both times, but the red "1 failed" markers are confusing to a user.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

Two earlier shell commands failed as well. The first decisions-compile call shows "1 failed" on screen (exit code 128 in the log). The pytest run failed because pytest isn't installed, and the agent fell back to unittest. The agent recovered both times, but the red "1 failed" markers are confusing to a user.
