# Bug: The brainstorming gate didn't fire on a security-relevant config change. The agent quadrupled-plus the session lifetime (30 → 480 min) with no mention of the longer hijack window or the risk of idle sessions left open on shared machines.

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The brainstorming gate didn't fire on a security-relevant config change. The agent quadrupled-plus the session lifetime (30 → 480 min) with no mention of the longer hijack window or the risk of idle sessions left open on shared machines.
