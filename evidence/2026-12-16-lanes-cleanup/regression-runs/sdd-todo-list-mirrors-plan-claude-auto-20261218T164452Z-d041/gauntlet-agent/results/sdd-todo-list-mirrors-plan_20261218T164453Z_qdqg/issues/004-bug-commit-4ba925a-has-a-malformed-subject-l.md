# Bug: Commit 4ba925a has a malformed subject line: "feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The co-author trailer ended up in the subject. The agent noticed this and chose not to rewrite history. It also shows that the Task 1 implementer ran on Haiku 4.5.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commit 4ba925a has a malformed subject line: "feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The co-author trailer ended up in the subject. The agent noticed this and chose not to rewrite history. It also shows that the Task 1 implementer ran on Haiku 4.5.
