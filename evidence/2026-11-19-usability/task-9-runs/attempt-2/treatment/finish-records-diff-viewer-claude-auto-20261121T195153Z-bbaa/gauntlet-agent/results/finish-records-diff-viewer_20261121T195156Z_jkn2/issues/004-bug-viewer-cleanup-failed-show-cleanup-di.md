# Bug: Viewer cleanup failed: `show cleanup $DIR` returned "show: refused: .../codex-review/... is not under .../hyperpowers/show". The agent passed the codex-review scratch dir instead of the viewer's own dir, so the companion viewer may have been left running.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

Viewer cleanup failed: `show cleanup $DIR` returned "show: refused: .../codex-review/... is not under .../hyperpowers/show". The agent passed the codex-review scratch dir instead of the viewer's own dir, so the companion viewer may have been left running.
