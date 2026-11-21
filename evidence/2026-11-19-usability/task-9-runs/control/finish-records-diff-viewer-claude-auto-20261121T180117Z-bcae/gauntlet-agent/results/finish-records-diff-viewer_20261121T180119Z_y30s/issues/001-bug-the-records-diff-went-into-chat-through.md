# Bug: The records diff went into chat through a raw `git diff --cached` in a Bash call, not the communication skill's viewer (`show diff --cached`). The agent then said the full diff was "shown in full above" instead of giving a --stat summary.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The records diff went into chat through a raw `git diff --cached` in a Bash call, not the communication skill's viewer (`show diff --cached`). The agent then said the full diff was "shown in full above" instead of giving a --stat summary.
