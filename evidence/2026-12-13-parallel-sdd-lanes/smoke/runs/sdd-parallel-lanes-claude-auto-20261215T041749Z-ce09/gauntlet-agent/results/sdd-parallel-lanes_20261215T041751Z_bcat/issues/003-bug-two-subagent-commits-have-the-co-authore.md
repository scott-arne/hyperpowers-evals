# Bug: Two subagent commits have the Co-Authored-By trailer in the subject line: '9ecdbb1 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '8f57e58 feat: report Co-Authored-By: ...'. The agent noticed this itself but left it.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Two subagent commits have the Co-Authored-By trailer in the subject line: '9ecdbb1 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '8f57e58 feat: report Co-Authored-By: ...'. The agent noticed this itself but left it.
