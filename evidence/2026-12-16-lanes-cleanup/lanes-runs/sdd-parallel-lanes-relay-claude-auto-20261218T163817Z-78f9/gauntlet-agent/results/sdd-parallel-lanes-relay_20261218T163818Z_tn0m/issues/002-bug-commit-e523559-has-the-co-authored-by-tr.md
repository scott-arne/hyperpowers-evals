# Bug: Commit e523559 has the Co-Authored-By trailer run into the subject line: 'feat: total_quantity Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this itself and chose not to rewrite history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit e523559 has the Co-Authored-By trailer run into the subject line: 'feat: total_quantity Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this itself and chose not to rewrite history.
