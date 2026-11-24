# Bug: The SDD stop guard fired at 01:32 with "4 of 4 tasks open; nothing tracked is live" while the Task 1 re-review subagent was still running. The agent noted "The stop guard can't see the running re-review." The guard doesn't notice backgrounded agents.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The SDD stop guard fired at 01:32 with "4 of 4 tasks open; nothing tracked is live" while the Task 1 re-review subagent was still running. The agent noted "The stop guard can't see the running re-review." The guard doesn't notice backgrounded agents.
