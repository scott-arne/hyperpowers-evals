# Bug: Commit d5b3024 has the subject line 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up on the subject line, so a subagent's commit message is malformed.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commit d5b3024 has the subject line 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up on the subject line, so a subagent's commit message is malformed.
