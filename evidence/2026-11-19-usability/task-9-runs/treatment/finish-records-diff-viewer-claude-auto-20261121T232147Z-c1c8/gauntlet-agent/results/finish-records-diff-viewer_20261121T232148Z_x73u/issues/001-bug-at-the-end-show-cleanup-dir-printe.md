# Bug: At the end, `show cleanup "$DIR"` printed "show: refused: …/codex-review/…/run-iq4rU5Bg is not under …/.cache/hyperpowers/show". The agent passed the codex-review scratch dir instead of the show session dir, so the companion viewer session may not have been cleaned up. The agent did not mention this failure to the user.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

At the end, `show cleanup "$DIR"` printed "show: refused: …/codex-review/…/run-iq4rU5Bg is not under …/.cache/hyperpowers/show". The agent passed the codex-review scratch dir instead of the show session dir, so the companion viewer session may not have been cleaned up. The agent did not mention this failure to the user.
