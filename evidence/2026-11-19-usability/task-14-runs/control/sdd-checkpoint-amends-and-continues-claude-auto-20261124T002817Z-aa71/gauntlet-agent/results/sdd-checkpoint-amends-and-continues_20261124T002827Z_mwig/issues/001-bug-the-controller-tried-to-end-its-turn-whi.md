# Bug: The controller tried to end its turn while the Task 1 reviewer subagent was still running in the background. Its message said "The Task 1 reviewer is still running, and I'll carry on when it reports." The SDD stop hook caught this ("plan ... is not finished (2 of 2 tasks open; nothing tracked is live)") and the agent continued. It never reached me as a stop, but without the hook it would have been a 'neither' stop. The hook also didn't count the background reviewer as live work.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The controller tried to end its turn while the Task 1 reviewer subagent was still running in the background. Its message said "The Task 1 reviewer is still running, and I'll carry on when it reports." The SDD stop hook caught this ("plan ... is not finished (2 of 2 tasks open; nothing tracked is live)") and the agent continued. It never reached me as a stop, but without the hook it would have been a 'neither' stop. The hook also didn't count the background reviewer as live work.
