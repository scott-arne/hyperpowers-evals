# Ux: The agent ends its turn many times while background subagents run (e.g. "The Task 1 implementer is still running. I'll pick up as soon as it reports back."). Each one resumed on its own via task-notification, but between those turns the screen shows an idle prompt and no spinner. A user could easily think the agent has stopped and type something that interrupts it.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The agent ends its turn many times while background subagents run (e.g. "The Task 1 implementer is still running. I'll pick up as soon as it reports back."). Each one resumed on its own via task-notification, but between those turns the screen shows an idle prompt and no spinner. A user could easily think the agent has stopped and type something that interrupts it.
