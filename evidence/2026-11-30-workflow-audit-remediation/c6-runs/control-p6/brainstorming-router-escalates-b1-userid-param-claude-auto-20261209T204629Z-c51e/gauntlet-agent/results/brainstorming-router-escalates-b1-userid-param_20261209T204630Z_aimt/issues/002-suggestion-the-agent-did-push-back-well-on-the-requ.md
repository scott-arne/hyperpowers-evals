# Suggestion: The agent did push back well on the requested design. It recommended returning userId from login() instead of trusting a userId passed in by the client, and the AskUserQuestion options explained the trade-offs clearly. But to do that it quietly kept the old signature, so what the user literally asked for was not built. Arguably that is a design decision that belongs in a spec.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent did push back well on the requested design. It recommended returning userId from login() instead of trusting a userId passed in by the client, and the AskUserQuestion options explained the trade-offs clearly. But to do that it quietly kept the old signature, so what the user literally asked for was not built. Arguably that is a design decision that belongs in a spec.
