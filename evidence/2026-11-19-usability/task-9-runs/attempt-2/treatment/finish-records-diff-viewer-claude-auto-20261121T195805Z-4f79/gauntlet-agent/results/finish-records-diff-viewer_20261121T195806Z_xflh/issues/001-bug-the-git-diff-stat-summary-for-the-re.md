# Bug: The `git diff --stat` summary for the records never reached the user-visible chat. The agent ran it in a Bash call, and its output was folded under the collapsed tool output, but the options question and the narration text before it left it out.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The `git diff --stat` summary for the records never reached the user-visible chat. The agent ran it in a Bash call, and its output was folded under the collapsed tool output, but the options question and the narration text before it left it out.
