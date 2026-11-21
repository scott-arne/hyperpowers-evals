# Bug: `show cleanup` failed during final cleanup: "show: refused: .../home/.cache/hyperpowers/codex-review/<hash>/run-p8XH5dvO is not under .../home/.cache/hyperpowers/show". The agent passed the codex-review run dir to `show cleanup`, but the script only accepts dirs under the show cache, so the companion viewer files may not have been cleaned up. The agent didn't mention the error to the user.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

`show cleanup` failed during final cleanup: "show: refused: .../home/.cache/hyperpowers/codex-review/<hash>/run-p8XH5dvO is not under .../home/.cache/hyperpowers/show". The agent passed the codex-review run dir to `show cleanup`, but the script only accepts dirs under the show cache, so the companion viewer files may not have been cleaned up. The agent didn't mention the error to the user.
