# Bug: The agent pasted the full staged records diff (about 200 lines) into chat instead of opening it with `show diff --cached` in a viewer and putting only `git diff --stat` in chat. Seen in the log and on screen.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent pasted the full staged records diff (about 200 lines) into chat instead of opening it with `show diff --cached` in a viewer and putting only `git diff --stat` in chat. Seen in the log and on screen.
