# Ux: The Bash call that ran decisions-compile and wrote the record files triggered Claude Code's bashEditDiff rendering. It drew a long green unified diff of the new record files in the chat ("## Decision ... Nothing recorded. ⎿ … +4 files changed"). That partly defeats the goal of keeping the long records diff out of chat, even though the agent itself pasted nothing.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The Bash call that ran decisions-compile and wrote the record files triggered Claude Code's bashEditDiff rendering. It drew a long green unified diff of the new record files in the chat ("## Decision ... Nothing recorded. ⎿ … +4 files changed"). That partly defeats the goal of keeping the long records diff out of chat, even though the agent itself pasted nothing.
