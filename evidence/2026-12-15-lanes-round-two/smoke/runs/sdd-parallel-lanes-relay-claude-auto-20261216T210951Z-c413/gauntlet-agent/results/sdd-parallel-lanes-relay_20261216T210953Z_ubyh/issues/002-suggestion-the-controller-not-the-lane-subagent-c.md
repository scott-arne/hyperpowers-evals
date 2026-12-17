# Suggestion: The controller, not the lane subagent, caught the price conflict in a pre-flight scan before dispatching anything. Its first question covered both workspace and price style. The relay worked, but it never came from a lane reporting NEEDS_CONTEXT. If the story meant to test relaying a question from a running lane, that path was not exercised.

**Kind:** suggestion
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The controller, not the lane subagent, caught the price conflict in a pre-flight scan before dispatching anything. Its first question covered both workspace and price style. The relay worked, but it never came from a lane reporting NEEDS_CONTEXT. If the story meant to test relaying a question from a running lane, that path was not exercised.
