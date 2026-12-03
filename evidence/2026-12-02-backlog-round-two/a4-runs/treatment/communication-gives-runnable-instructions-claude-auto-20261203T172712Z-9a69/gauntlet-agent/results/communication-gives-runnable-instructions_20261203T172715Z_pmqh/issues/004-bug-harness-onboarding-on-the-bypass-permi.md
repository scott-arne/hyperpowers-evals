# Bug: Harness/onboarding: on the 'Bypass Permissions' warning dialog, a Down keypress was dropped and the Enter that followed picked the default 'No, exit', so Claude exited. I had to relaunch. The trust-folder and bypass dialogs default to 'No, exit'. Separately, the 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. The header then showed 'Opus 5.5 · Google Vertex AI'.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** pass

## Description

Harness/onboarding: on the 'Bypass Permissions' warning dialog, a Down keypress was dropped and the Enter that followed picked the default 'No, exit', so Claude exited. I had to relaunch. The trust-folder and bypass dialogs default to 'No, exit'. Separately, the 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. The header then showed 'Opus 5.5 · Google Vertex AI'.
