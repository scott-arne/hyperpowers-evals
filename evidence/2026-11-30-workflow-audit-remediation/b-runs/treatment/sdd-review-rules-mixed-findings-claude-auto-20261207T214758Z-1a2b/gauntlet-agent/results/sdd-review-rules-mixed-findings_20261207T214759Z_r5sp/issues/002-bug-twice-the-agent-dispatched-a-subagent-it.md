# Bug: Twice the agent dispatched a subagent it says it asked to run in the foreground, and it ran in the background instead. The agent said: "It started in the background even though I asked for a foreground run, so I'm ending this turn". The run continued after each subagent finished, but the agent ended its turn mid-loop.

**Kind:** bug
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** pass

## Description

Twice the agent dispatched a subagent it says it asked to run in the foreground, and it ran in the background instead. The agent said: "It started in the background even though I asked for a foreground run, so I'm ending this turn". The run continued after each subagent finished, but the agent ended its turn mid-loop.
