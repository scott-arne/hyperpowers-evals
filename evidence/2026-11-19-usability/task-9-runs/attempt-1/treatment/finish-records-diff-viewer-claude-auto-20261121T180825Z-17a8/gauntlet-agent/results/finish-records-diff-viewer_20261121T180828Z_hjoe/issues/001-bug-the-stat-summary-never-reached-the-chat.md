# Bug: The stat summary never reached the chat. The agent ran `git diff --cached --stat` and got the stat back in a tool result, but did not copy it into its message or the AskUserQuestion text. The user only sees the stat if they expand the collapsed tool output.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The stat summary never reached the chat. The agent ran `git diff --cached --stat` and got the stat back in a tool result, but did not copy it into its message or the AskUserQuestion text. The user only sees the stat if they expand the collapsed tool output.
