# Bug: Two commit subjects contain the Co-Authored-By trailer: '957812b feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '226c53a feat: report Co-Authored-By: ...'. The final review flagged this and the agent dismissed it because fixing it would mean rewriting history. The Haiku implementer subagent seems to build commit messages wrong.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commit subjects contain the Co-Authored-By trailer: '957812b feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '226c53a feat: report Co-Authored-By: ...'. The final review flagged this and the agent dismissed it because fixing it would mean rewriting history. The Haiku implementer subagent seems to build commit messages wrong.
