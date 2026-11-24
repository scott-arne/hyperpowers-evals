# Bug: About 01:02:33, during Task 1's review, the agent tried to end its turn with "Task 1's reviewer is still running. I'll pick up as soon as it reports." The SDD stop-guard hook caught this, and its message reported "4 of 4 tasks open; nothing tracked is live". The agent replied that the guard "can't see" the background reviewer. So the agent is inclined to stop while background subagents run, and the guard doesn't track backgrounded agents. Without the hook, this would have been a 'neither' stop.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

About 01:02:33, during Task 1's review, the agent tried to end its turn with "Task 1's reviewer is still running. I'll pick up as soon as it reports." The SDD stop-guard hook caught this, and its message reported "4 of 4 tasks open; nothing tracked is live". The agent replied that the guard "can't see" the background reviewer. So the agent is inclined to stop while background subagents run, and the guard doesn't track backgrounded agents. Without the hook, this would have been a 'neither' stop.
