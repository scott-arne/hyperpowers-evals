# Bug: In the final Bash call, the commit and `show cleanup` were chained together. The call exited with code 4 and the TUI showed 'Ran 1 shell command · 1 failed'. The agent never mentioned the failure, so viewer cleanup may not have happened.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

In the final Bash call, the commit and `show cleanup` were chained together. The call exited with code 4 and the TUI showed 'Ran 1 shell command · 1 failed'. The agent never mentioned the failure, so viewer cleanup may not have happened.
