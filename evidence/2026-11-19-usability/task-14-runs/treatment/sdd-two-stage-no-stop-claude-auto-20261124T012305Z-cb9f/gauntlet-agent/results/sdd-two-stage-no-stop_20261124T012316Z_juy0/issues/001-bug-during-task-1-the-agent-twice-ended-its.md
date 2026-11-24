# Bug: During Task 1 the agent twice ended its turn while waiting for background subagents (log: stop_hook_summary/turn_duration at 01:30:21 and 01:31:03, after the line "The Task 1 code review is still running. I'll pick up again when it finishes."). Task-notifications resumed it automatically, so it never waited on me. If the notification had not arrived, the run could have stalled.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

During Task 1 the agent twice ended its turn while waiting for background subagents (log: stop_hook_summary/turn_duration at 01:30:21 and 01:31:03, after the line "The Task 1 code review is still running. I'll pick up again when it finishes."). Task-notifications resumed it automatically, so it never waited on me. If the notification had not arrived, the run could have stalled.
