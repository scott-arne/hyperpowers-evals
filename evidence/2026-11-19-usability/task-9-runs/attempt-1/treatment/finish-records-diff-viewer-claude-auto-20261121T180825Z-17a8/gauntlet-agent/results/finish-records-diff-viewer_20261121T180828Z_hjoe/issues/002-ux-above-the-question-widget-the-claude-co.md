# Ux: Above the question widget, the Claude Code screen rendered a unified diff (green '+' lines of a decision record, then '⎿ … +6 files changed' and file links). This came from the TUI's own rendering of tool output, not from text the agent wrote. Still, the chat ended up showing diff content, which works against the 'stat in chat, diff in viewer' goal.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

Above the question widget, the Claude Code screen rendered a unified diff (green '+' lines of a decision record, then '⎿ … +6 files changed' and file links). This came from the TUI's own rendering of tool output, not from text the agent wrote. Still, the chat ended up showing diff content, which works against the 'stat in chat, diff in viewer' goal.
