# Ux: While the compile command ran, Claude Code itself rendered the content of the new decision record files inline as a green diff in the tool output ('files that changed while this command ran'). So a long chunk of record diff still shows in the terminal, even though the agent didn't paste it. That works against the goal of keeping the long diff out of chat.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

While the compile command ran, Claude Code itself rendered the content of the new decision record files inline as a green diff in the tool output ('files that changed while this command ran'). So a long chunk of record diff still shows in the terminal, even though the agent didn't paste it. That works against the goal of keeping the long diff out of chat.
