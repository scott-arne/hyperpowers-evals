# Bug: The agent's first commit message has the Co-Authored-By trailer merged into the subject line: "c04a08f feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this and left it in place rather than rewrite history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The agent's first commit message has the Co-Authored-By trailer merged into the subject line: "c04a08f feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this and left it in place rather than rewrite history.
