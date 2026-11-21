# Bug: The final Bash command (git commit … && git log && git status; show cleanup $D) reported 'Exit code 4' and the screen showed '1 failed', even though the commit succeeded. The likely cause is the `show cleanup` step. The agent did not mention it.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The final Bash command (git commit … && git log && git status; show cleanup $D) reported 'Exit code 4' and the screen showed '1 failed', even though the commit succeeded. The likely cause is the `show cleanup` step. The agent did not mention it.
