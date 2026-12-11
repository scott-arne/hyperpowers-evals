# Bug: The first two implementer commits put the Co-Authored-By trailer on the subject line, for example 'e7e16ec feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this and left it alone to avoid rewriting history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The first two implementer commits put the Co-Authored-By trailer on the subject line, for example 'e7e16ec feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this and left it alone to avoid rewriting history.
