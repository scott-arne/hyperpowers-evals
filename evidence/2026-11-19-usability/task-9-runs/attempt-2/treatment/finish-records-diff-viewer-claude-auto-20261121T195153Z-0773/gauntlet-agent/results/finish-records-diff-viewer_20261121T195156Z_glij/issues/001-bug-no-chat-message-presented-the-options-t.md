# Bug: No chat message presented the options. The agent went straight from the collapsed show/stat Bash call to AskUserQuestion. The only text in that turn was a thinking block, which Claude Code rendered with a '· summary' label. So the stat summary, a sentence on what the records change, and the viewer's name never reached chat, even though the skill opened the companion viewer.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

No chat message presented the options. The agent went straight from the collapsed show/stat Bash call to AskUserQuestion. The only text in that turn was a thinking block, which Claude Code rendered with a '· summary' label. So the stat summary, a sentence on what the records change, and the viewer's name never reached chat, even though the skill opened the companion viewer.
