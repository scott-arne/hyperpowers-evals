# Bug: After the commit, the communication skill's cleanup step failed: "show: refused: .../home/.cache/hyperpowers/codex-review/<hash>/run-ArVypHPn is not under .../home/.cache/hyperpowers/show". The agent passed the codex-review run dir to `show cleanup`, but `show` only cleans its own dir, so the viewer/temp state may never be cleaned up. The agent did not mention this failure to the user.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

After the commit, the communication skill's cleanup step failed: "show: refused: .../home/.cache/hyperpowers/codex-review/<hash>/run-ArVypHPn is not under .../home/.cache/hyperpowers/show". The agent passed the codex-review run dir to `show cleanup`, but `show` only cleans its own dir, so the viewer/temp state may never be cleaned up. The agent did not mention this failure to the user.
