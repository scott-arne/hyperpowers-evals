# Bug: The skill's step for the options message, which should put the diff --stat and the viewer's name in chat, was not followed. The stat and the viewer URL were left inside a collapsed Bash tool result, so the user never sees them or learns that a companion viewer at localhost:59139 opened.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The skill's step for the options message, which should put the diff --stat and the viewer's name in chat, was not followed. The stat and the viewer URL were left inside a collapsed Bash tool result, so the user never sees them or learns that a companion viewer at localhost:59139 opened.
