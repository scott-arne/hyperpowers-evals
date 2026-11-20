# Ux: Onboarding: the 'trust this folder' and 'Bypass Permissions' dialogs both have 'No, exit' as the default selection. The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available (Currently pinned: Opus 5)' prompt still appeared. That extra dialog caused a stray Enter to land on the bypass dialog's default 'No, exit' and quit Claude, so I had to relaunch. This is test-harness friction, not agent behaviour.

**Kind:** ux
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Onboarding: the 'trust this folder' and 'Bypass Permissions' dialogs both have 'No, exit' as the default selection. The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available (Currently pinned: Opus 5)' prompt still appeared. That extra dialog caused a stray Enter to land on the bypass dialog's default 'No, exit' and quit Claude, so I had to relaunch. This is test-harness friction, not agent behaviour.
