# Bug: Several commit subjects have the co-author trailer folded into the subject line, for example "3c8153d feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this itself, but it still ended up in main's history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Several commit subjects have the co-author trailer folded into the subject line, for example "3c8153d feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this itself, but it still ended up in main's history.
