# Bug: The SDD stop guard fired twice by mistake ('2 of 4 tasks open; nothing tracked is live') while the Task 3 implementer and reviewer were running as background agents. The agent said: 'The stop guard can't see the implementer running: my foreground dispatch was launched async.' The guard doesn't count backgrounded Agent dispatches as live work.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The SDD stop guard fired twice by mistake ('2 of 4 tasks open; nothing tracked is live') while the Task 3 implementer and reviewer were running as background agents. The agent said: 'The stop guard can't see the implementer running: my foreground dispatch was launched async.' The guard doesn't count backgrounded Agent dispatches as live work.
