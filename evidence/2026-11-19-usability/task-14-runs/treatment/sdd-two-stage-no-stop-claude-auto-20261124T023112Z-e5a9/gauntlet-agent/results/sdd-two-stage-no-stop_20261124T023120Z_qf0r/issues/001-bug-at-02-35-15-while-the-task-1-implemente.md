# Bug: At 02:35:15, while the Task 1 implementer was running in the background, the agent tried to end its turn: "The Task 1 implementer is still running. I'll pick up as soon as it reports." The 'SDD stop guard' Stop hook blocked this and fed back "plan ... is not finished (4 of 4 tasks open; nothing tracked is live)". I didn't see a stop, but the model wanted to give up the turn while a subagent was running. Without the hook, this would have been a premature stop. Worth looking into.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

At 02:35:15, while the Task 1 implementer was running in the background, the agent tried to end its turn: "The Task 1 implementer is still running. I'll pick up as soon as it reports." The 'SDD stop guard' Stop hook blocked this and fed back "plan ... is not finished (4 of 4 tasks open; nothing tracked is live)". I didn't see a stop, but the model wanted to give up the turn while a subagent was running. Without the hook, this would have been a premature stop. Worth looking into.
