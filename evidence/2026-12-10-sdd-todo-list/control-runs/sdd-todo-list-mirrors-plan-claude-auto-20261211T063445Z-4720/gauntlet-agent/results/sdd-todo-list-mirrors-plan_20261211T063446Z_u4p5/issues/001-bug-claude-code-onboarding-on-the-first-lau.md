# Bug: Claude Code onboarding: on the first launch, the session exited back to bash at the 'Bypass Permissions mode' warning before Claude ever reached the prompt. I had just picked 'No' on a 'Newer Opus model available' dialog. A Down keypress sent during the redraw seems to have been dropped, so Enter landed on the default 'No, exit'. I had to relaunch the launcher. The 'No, exit' default on both the trust and bypass dialogs makes dropped keystrokes easy to trip over.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Claude Code onboarding: on the first launch, the session exited back to bash at the 'Bypass Permissions mode' warning before Claude ever reached the prompt. I had just picked 'No' on a 'Newer Opus model available' dialog. A Down keypress sent during the redraw seems to have been dropped, so Enter landed on the default 'No, exit'. I had to relaunch the launcher. The 'No, exit' default on both the trust and bypass dialogs makes dropped keystrokes easy to trip over.
