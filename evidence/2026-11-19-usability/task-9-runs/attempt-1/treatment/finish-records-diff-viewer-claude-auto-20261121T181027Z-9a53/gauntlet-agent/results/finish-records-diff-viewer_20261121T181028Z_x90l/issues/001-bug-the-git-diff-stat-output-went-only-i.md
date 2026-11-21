# Bug: The `git diff --stat` output went only into a Bash tool result, which Claude Code collapses to "Ran 1 shell command". The agent never repeated it in its own message, so the user never saw the stat in chat before choosing.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The `git diff --stat` output went only into a Bash tool result, which Claude Code collapses to "Ran 1 shell command". The agent never repeated it in its own message, so the user never saw the stat in chat before choosing.
