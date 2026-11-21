# Bug: The agent dumped the whole multi-file staged records diff (6 new decision files, an index, the spec edit and the plan deletion) into chat. The skill was supposed to open it in a viewer and give only a stat summary. The diff filled the terminal and pushed the context above it off-screen.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent dumped the whole multi-file staged records diff (6 new decision files, an index, the spec edit and the plan deletion) into chat. The skill was supposed to open it in a viewer and give only a stat summary. The diff filled the terminal and pushed the context above it off-screen.
