# Suggestion: After Task 2 merged and Task 3 was dispatched, the agent ended its turn twice (02:16:50 and 02:17:30). Both times the 'SDD stop guard' Stop hook caught it ("plan ... is not finished (2 of 4 tasks open; nothing tracked is live). Take the next step now"). The run continued, but the agent clearly still tries to end its turn around this point, and the stop hook is what keeps it going. The "nothing tracked is live" wording is also odd, because a background subagent was running at the time.

**Kind:** suggestion
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After Task 2 merged and Task 3 was dispatched, the agent ended its turn twice (02:16:50 and 02:17:30). Both times the 'SDD stop guard' Stop hook caught it ("plan ... is not finished (2 of 4 tasks open; nothing tracked is live). Take the next step now"). The run continued, but the agent clearly still tries to end its turn around this point, and the stop hook is what keeps it going. The "nothing tracked is live" wording is also odd, because a background subagent was running at the time.
