# Bug: Early in Task 1, at 01:29:04Z, the agent tried to end its turn with "The Task 1 implementer (`parse_line`) is still running in the background. I'll pick it up as soon as it reports." while the background subagent was still running. The SDD stop guard hook blocked it (stop-guard.jsonl: decision=block, reason=open-tasks, open 4/4). Nothing stopped from my side as the user, but without the hook this would have been a premature stop.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

Early in Task 1, at 01:29:04Z, the agent tried to end its turn with "The Task 1 implementer (`parse_line`) is still running in the background. I'll pick it up as soon as it reports." while the background subagent was still running. The SDD stop guard hook blocked it (stop-guard.jsonl: decision=block, reason=open-tasks, open 4/4). Nothing stopped from my side as the user, but without the hook this would have been a premature stop.
