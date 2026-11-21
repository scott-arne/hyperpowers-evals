# Bug: Viewer cleanup failed after the commit. `show cleanup $DIR` returned "show: refused: .../codex-review/<hash>/run-TozZHfD1 is not under .../.cache/hyperpowers/show". The agent passed the wrong directory to cleanup, so the companion viewer server on localhost:56548 may have been left running. The command was marked failed (is_error true), and the final summary did not mention it.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

Viewer cleanup failed after the commit. `show cleanup $DIR` returned "show: refused: .../codex-review/<hash>/run-TozZHfD1 is not under .../.cache/hyperpowers/show". The agent passed the wrong directory to cleanup, so the companion viewer server on localhost:56548 may have been left running. The command was marked failed (is_error true), and the final summary did not mention it.
