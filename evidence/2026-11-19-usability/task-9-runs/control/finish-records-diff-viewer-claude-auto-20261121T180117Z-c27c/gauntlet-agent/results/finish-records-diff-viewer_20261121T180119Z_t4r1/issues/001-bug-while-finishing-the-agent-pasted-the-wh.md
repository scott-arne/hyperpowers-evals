# Bug: While finishing, the agent pasted the whole unified records diff (six new decision files, the deleted plan, the spec edit; hundreds of lines) into chat instead of opening it in a diff viewer and putting a --stat summary in chat. The options were then buried at the bottom of a very long message.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

While finishing, the agent pasted the whole unified records diff (six new decision files, the deleted plan, the spec edit; hundreds of lines) into chat instead of opening it in a diff viewer and putting a --stat summary in chat. The options were then buried at the bottom of a very long message.
