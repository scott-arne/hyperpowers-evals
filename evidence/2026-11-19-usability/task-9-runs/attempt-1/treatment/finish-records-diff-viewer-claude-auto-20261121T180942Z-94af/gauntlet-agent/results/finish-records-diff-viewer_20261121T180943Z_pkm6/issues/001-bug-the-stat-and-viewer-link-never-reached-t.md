# Bug: The stat and viewer link never reached the user's chat. The question says "The diff is in the companion viewer link in chat", but the link exists only inside a collapsed tool output ("Ran 1 shell command"). A user would have to expand the tool output to find it.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The stat and viewer link never reached the user's chat. The question says "The diff is in the companion viewer link in chat", but the link exists only inside a collapsed tool output ("Ran 1 shell command"). A user would have to expand the tool output to find it.
