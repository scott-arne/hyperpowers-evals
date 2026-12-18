# Bug: Three commits made by implementer subagents (eb7919d, ac8b74f, 5ce81e8) have the Co-Authored-By trailer stuck onto the subject line, e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent's own summary mentions this too.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Three commits made by implementer subagents (eb7919d, ac8b74f, 5ce81e8) have the Co-Authored-By trailer stuck onto the subject line, e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent's own summary mentions this too.
