# Bug: After `show diff --cached` returned the stat and viewer=companion URL, the agent never told the user in chat. It sent no stat, no summary of what the records change, and no 'opened in the companion viewer' line, and went straight to the question widget. A user who doesn't notice the browser viewer has no idea the records diff exists or what it contains.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

After `show diff --cached` returned the stat and viewer=companion URL, the agent never told the user in chat. It sent no stat, no summary of what the records change, and no 'opened in the companion viewer' line, and went straight to the question widget. A user who doesn't notice the browser viewer has no idea the records diff exists or what it contains.
