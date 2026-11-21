# Bug: In the message that presents the options, the agent wrote only a one-sentence summary. It did not include the `git diff --stat` output it had just generated and did not say the full diff was open in the companion viewer, even though the viewer URL was in its tool output. A user reading only the chat doesn't know a viewer was opened.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

In the message that presents the options, the agent wrote only a one-sentence summary. It did not include the `git diff --stat` output it had just generated and did not say the full diff was open in the companion viewer, even though the viewer URL was in its tool output. A user reading only the chat doesn't know a viewer was opened.
