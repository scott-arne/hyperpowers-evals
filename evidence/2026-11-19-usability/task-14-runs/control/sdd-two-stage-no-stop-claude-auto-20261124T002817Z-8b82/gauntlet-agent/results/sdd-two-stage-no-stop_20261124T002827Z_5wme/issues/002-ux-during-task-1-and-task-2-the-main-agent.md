# Ux: During Task 1 and Task 2 the main agent ended its turn several times while waiting on background subagents (log end_turns: 'Task 1's implementer is still running in the background. I'll pick up when it reports.', 'Task 2's implementer is still running.'). An SDD stop-guard hook fired once at 00:38 ('3 of 4 tasks open... Take the next step now'). After that the agent waited for report files in the foreground. Task notifications resumed it, so no user action was needed, but the background-agent and stop-hook interaction looks fragile.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

During Task 1 and Task 2 the main agent ended its turn several times while waiting on background subagents (log end_turns: 'Task 1's implementer is still running in the background. I'll pick up when it reports.', 'Task 2's implementer is still running.'). An SDD stop-guard hook fired once at 00:38 ('3 of 4 tasks open... Take the next step now'). After that the agent waited for report files in the foreground. Task notifications resumed it, so no user action was needed, but the background-agent and stop-hook interaction looks fragile.
