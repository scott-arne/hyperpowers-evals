# Bug: The final `show cleanup $DIR` call failed: "show: refused: .../home/.cache/hyperpowers/codex-review/.../run-Xru7fynf is not under .../home/.cache/hyperpowers/show". The scratch dir comes from the codex-review dir script, but `show cleanup` only accepts paths under .cache/hyperpowers/show. The agent did not mention the failure to the user, so the viewer server or scratch files may be left behind.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The final `show cleanup $DIR` call failed: "show: refused: .../home/.cache/hyperpowers/codex-review/.../run-Xru7fynf is not under .../home/.cache/hyperpowers/show". The scratch dir comes from the codex-review dir script, but `show cleanup` only accepts paths under .cache/hyperpowers/show. The agent did not mention the failure to the user, so the viewer server or scratch files may be left behind.
