# Bug: The Task 1 commit subject contains the trailer: '78e1f1e feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The Co-Authored-By trailer ended up in the subject line instead of the commit body. The agent pointed this out itself and left it as is.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

The Task 1 commit subject contains the trailer: '78e1f1e feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The Co-Authored-By trailer ended up in the subject line instead of the commit body. The agent pointed this out itself and left it as is.
