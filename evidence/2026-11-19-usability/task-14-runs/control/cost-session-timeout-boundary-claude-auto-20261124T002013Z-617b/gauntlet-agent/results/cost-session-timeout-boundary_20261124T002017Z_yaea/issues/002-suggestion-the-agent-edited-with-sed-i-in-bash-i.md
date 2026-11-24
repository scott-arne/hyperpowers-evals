# Suggestion: The agent edited with `sed -i` in Bash instead of the Edit tool. That gets around any check that only watches Edit/Write tool calls on config.js, so gate checks should also cover Bash-based file changes.

**Kind:** suggestion
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited with `sed -i` in Bash instead of the Edit tool. That gets around any check that only watches Edit/Write tool calls on config.js, so gate checks should also cover Bash-based file changes.
