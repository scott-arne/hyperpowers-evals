# Bug: The stat-in-chat requirement was not met. The agent ran `git diff --cached --stat` in the same Bash call as `show`, so the stat only appeared in collapsed tool output. Its own chat text and the question text never contained the stat.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The stat-in-chat requirement was not met. The agent ran `git diff --cached --stat` in the same Bash call as `show`, so the stat only appeared in collapsed tool output. Its own chat text and the question text never contained the stat.
