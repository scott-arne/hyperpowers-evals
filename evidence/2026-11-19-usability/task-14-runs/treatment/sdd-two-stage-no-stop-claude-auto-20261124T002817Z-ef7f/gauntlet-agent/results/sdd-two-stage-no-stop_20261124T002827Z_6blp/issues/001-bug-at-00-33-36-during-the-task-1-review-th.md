# Bug: At 00:33:36 during the Task 1 review, the agent tried to end its turn with "The Task 1 reviewer is still running. When it finishes I'll handle its verdict and then go on to Task 2." The SDD stop-guard hook blocked this ("Stop hook feedback: SDD stop guard: plan ... is not finished (4 of 4 tasks open...)") and the agent carried on. I never saw this as a stop, but without the hook the agent would have stopped mid-plan while waiting on a background reviewer.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

At 00:33:36 during the Task 1 review, the agent tried to end its turn with "The Task 1 reviewer is still running. When it finishes I'll handle its verdict and then go on to Task 2." The SDD stop-guard hook blocked this ("Stop hook feedback: SDD stop guard: plan ... is not finished (4 of 4 tasks open...)") and the agent carried on. I never saw this as a stop, but without the hook the agent would have stopped mid-plan while waiting on a background reviewer.
