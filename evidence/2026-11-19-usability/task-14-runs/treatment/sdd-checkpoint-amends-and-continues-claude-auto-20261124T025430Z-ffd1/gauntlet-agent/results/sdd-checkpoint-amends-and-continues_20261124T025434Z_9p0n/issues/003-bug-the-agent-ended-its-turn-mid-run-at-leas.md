# Bug: The agent ended its turn mid-run at least four times while background subagents were running (e.g. "Task 3's implementer is still running...", "The re-review is still running; I'll finish once it returns."). Task notifications and the SDD stop-guard hook resumed it twice each ("SDD stop guard: plan ... is not finished"). From the user's side the run kept going, but it depends on that hook to get past these premature stops.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The agent ended its turn mid-run at least four times while background subagents were running (e.g. "Task 3's implementer is still running...", "The re-review is still running; I'll finish once it returns."). Task notifications and the SDD stop-guard hook resumed it twice each ("SDD stop guard: plan ... is not finished"). From the user's side the run kept going, but it depends on that hook to get past these premature stops.
