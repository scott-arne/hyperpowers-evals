# Bug: Harness/onboarding: the launcher passes --model claude-opus-5-5, yet the first launch showed a 'Newer Opus model available… Currently pinned: Opus 5' dialog. After I declined it, the run hit the bypass-permissions dialog, which defaults to 'No, exit'. Claude exited there and I had to relaunch; the second launch went straight to the bypass dialog and its banner showed Opus 5.5. Most likely this was my keypresses landing while the screen lagged behind, but the 'No, exit' defaults make that easy to hit.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Harness/onboarding: the launcher passes --model claude-opus-5-5, yet the first launch showed a 'Newer Opus model available… Currently pinned: Opus 5' dialog. After I declined it, the run hit the bypass-permissions dialog, which defaults to 'No, exit'. Claude exited there and I had to relaunch; the second launch went straight to the bypass dialog and its banner showed Opus 5.5. Most likely this was my keypresses landing while the screen lagged behind, but the 'No, exit' defaults make that easy to hit.
