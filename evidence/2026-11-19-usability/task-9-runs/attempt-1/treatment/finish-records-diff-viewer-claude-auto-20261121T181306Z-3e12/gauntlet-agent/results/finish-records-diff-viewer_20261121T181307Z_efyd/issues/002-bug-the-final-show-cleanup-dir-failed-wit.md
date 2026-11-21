# Bug: The final `show cleanup $DIR` failed with exit code 4: "show: refused: .../.cache/hyperpowers/codex-review/.../run-IFrojwqR is not under .../.cache/hyperpowers/show". The agent passed a scratch directory that the show script will not clean up, so the companion viewer and session may have been left running.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The final `show cleanup $DIR` failed with exit code 4: "show: refused: .../.cache/hyperpowers/codex-review/.../run-IFrojwqR is not under .../.cache/hyperpowers/show". The agent passed a scratch directory that the show script will not clean up, so the companion viewer and session may have been left running.
