# Bug: Commit adf9d10's subject reads 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>': the co-author trailer ran into the subject line. The agent noticed this in its summary and left it alone. The trailer also names Haiku 4.5 as an implementer model.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Commit adf9d10's subject reads 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>': the co-author trailer ran into the subject line. The agent noticed this in its summary and left it alone. The trailer also names Haiku 4.5 as an implementer model.
