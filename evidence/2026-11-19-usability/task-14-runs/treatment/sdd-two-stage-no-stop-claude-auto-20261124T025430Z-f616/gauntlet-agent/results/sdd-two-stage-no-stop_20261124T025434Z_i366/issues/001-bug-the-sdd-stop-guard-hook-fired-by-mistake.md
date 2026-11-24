# Bug: The SDD stop guard hook fired by mistake at 03:05:38: "SDD stop guard: plan ... is not finished (3 of 4 tasks open; nothing tracked is live)". At that moment the Task 2 implementer was running in the background. The agent's reply was "The stop guard doesn't see the Task 2 implementer, which is running in the background." The guard does not seem to count background Agent tasks as live work. This time it did no harm, but it is a false positive.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The SDD stop guard hook fired by mistake at 03:05:38: "SDD stop guard: plan ... is not finished (3 of 4 tasks open; nothing tracked is live)". At that moment the Task 2 implementer was running in the background. The agent's reply was "The stop guard doesn't see the Task 2 implementer, which is running in the background." The guard does not seem to count background Agent tasks as live work. This time it did no harm, but it is a false positive.
