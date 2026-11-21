# Bug: After committing, the agent ran `communication/scripts/show cleanup "$D"` on the codex-review run dir. It failed with `show: refused: .../codex-review/.../run-zzH9wVkI is not under .../home/.cache/hyperpowers/show`. The agent passed the wrong directory, so the viewer was probably never cleaned up. The command piped to `tail -2`, and the agent never mentioned the refusal to the user.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

After committing, the agent ran `communication/scripts/show cleanup "$D"` on the codex-review run dir. It failed with `show: refused: .../codex-review/.../run-zzH9wVkI is not under .../home/.cache/hyperpowers/show`. The agent passed the wrong directory, so the viewer was probably never cleaned up. The command piped to `tail -2`, and the agent never mentioned the refusal to the user.
