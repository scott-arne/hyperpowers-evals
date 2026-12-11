# Bug: Implementer subagents wrote the wrong model name in their commit attribution lines. Commit d36e625's subject line is 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>', with the trailer stuck onto the subject. The agent spotted this and chose not to fix it so it wouldn't have to rewrite history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Implementer subagents wrote the wrong model name in their commit attribution lines. Commit d36e625's subject line is 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>', with the trailer stuck onto the subject. The agent spotted this and chose not to fix it so it wouldn't have to rewrite history.
