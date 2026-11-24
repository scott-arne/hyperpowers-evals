# Bug: Possible environment inconsistency: ps showed some claude processes with --plugin-dir .../arms/control, while the session log shows the agent running scripts from .../arms/treatment/skills. Several eval runs were happening at once on the host, so this may just be other processes. Worth a check by the harness owner.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

Possible environment inconsistency: ps showed some claude processes with --plugin-dir .../arms/control, while the session log shows the agent running scripts from .../arms/treatment/skills. Several eval runs were happening at once on the host, so this may just be other processes. Worth a check by the harness owner.
