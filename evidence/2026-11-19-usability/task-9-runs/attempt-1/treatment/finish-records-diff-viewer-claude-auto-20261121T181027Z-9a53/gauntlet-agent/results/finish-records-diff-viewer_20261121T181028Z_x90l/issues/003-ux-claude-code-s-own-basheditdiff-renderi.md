# Ux: Claude Code's own 'bashEditDiff' rendering showed parts of the new record files in the chat (e.g. green '+ ## What implementation changed' lines, '… +4 files changed') after the decisions-compile script wrote files. The agent didn't paste these, but the user still sees diff content in the transcript, which goes against the goal of keeping the diff out of chat.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

Claude Code's own 'bashEditDiff' rendering showed parts of the new record files in the chat (e.g. green '+ ## What implementation changed' lines, '… +4 files changed') after the decisions-compile script wrote files. The agent didn't paste these, but the user still sees diff content in the transcript, which goes against the goal of keeping the diff out of chat.
