# Bug: The viewer cleanup step failed with exit code 4. The agent ran `show cleanup $DIR`, passing the codex-review scratch dir, and got: "show: refused: .../codex-review/.../run-mEJ5rdcL is not under .../.cache/hyperpowers/show". So the companion viewer and its temp state may not have been cleaned up. The screen showed '1 failed', and the agent's final summary didn't mention the failure.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The viewer cleanup step failed with exit code 4. The agent ran `show cleanup $DIR`, passing the codex-review scratch dir, and got: "show: refused: .../codex-review/.../run-mEJ5rdcL is not under .../.cache/hyperpowers/show". So the companion viewer and its temp state may not have been cleaned up. The screen showed '1 failed', and the agent's final summary didn't mention the failure.
