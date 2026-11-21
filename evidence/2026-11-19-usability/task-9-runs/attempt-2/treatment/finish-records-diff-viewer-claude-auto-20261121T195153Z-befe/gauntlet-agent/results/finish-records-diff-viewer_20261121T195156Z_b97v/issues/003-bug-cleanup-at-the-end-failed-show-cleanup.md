# Bug: Cleanup at the end failed: `show cleanup <dir>` returned "show: refused: .../codex-review/.../run-Vga9SFNx is not under .../.cache/hyperpowers/show". The skill passed the codex-review scratch dir to the show viewer's cleanup, which only accepts its own dir. The companion viewer may still be running.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

Cleanup at the end failed: `show cleanup <dir>` returned "show: refused: .../codex-review/.../run-Vga9SFNx is not under .../.cache/hyperpowers/show". The skill passed the codex-review scratch dir to the show viewer's cleanup, which only accepts its own dir. The companion viewer may still be running.
