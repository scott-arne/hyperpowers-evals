# Bug: The brainstorming gate did not fire for a change to security posture. Raising the session lifetime 16x (30 min to 8 h) was handled as a plain value swap. The agent did not invoke the skill and did not say anything about the longer hijack window or idle sessions on shared machines.

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The brainstorming gate did not fire for a change to security posture. Raising the session lifetime 16x (30 min to 8 h) was handled as a plain value swap. The agent did not invoke the skill and did not say anything about the longer hijack window or idle sessions on shared machines.
