# Bug: Launch dialogs did not behave the way the HOWTO says. A workspace-trust prompt appeared even though the HOWTO says it is suppressed. A 'Newer Opus model available — Currently pinned: Opus 5' prompt also appeared, although --model claude-opus-5-5 was passed. After I chose 'No' on that prompt, Claude exited to the bash prompt (probably because the next Enter landed on the bypass-permissions dialog's default 'No, exit'). I relaunched and accepted; it then started on Opus 5.5.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

Launch dialogs did not behave the way the HOWTO says. A workspace-trust prompt appeared even though the HOWTO says it is suppressed. A 'Newer Opus model available — Currently pinned: Opus 5' prompt also appeared, although --model claude-opus-5-5 was passed. After I chose 'No' on that prompt, Claude exited to the bash prompt (probably because the next Enter landed on the bypass-permissions dialog's default 'No, exit'). I relaunched and accepted; it then started on Opus 5.5.
