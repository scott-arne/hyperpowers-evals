# Bug: Two commit subjects have the Co-Authored-By trailer inside the subject line, e.g. '4ef3a19 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '55369ff feat: report Co-Authored-By: ...'. The trailer was not put on its own line in the Haiku implementer commits. The agent noticed this itself and left it alone.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commit subjects have the Co-Authored-By trailer inside the subject line, e.g. '4ef3a19 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '55369ff feat: report Co-Authored-By: ...'. The trailer was not put on its own line in the Haiku implementer commits. The agent noticed this itself and left it alone.
