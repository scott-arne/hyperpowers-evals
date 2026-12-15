# Bug: Commit hygiene: some commit subjects run into the trailer, e.g. 'feat: count_words Co-Authored-By: Claude Haiku 4.5'. The agent flagged this itself and left it alone rather than rewrite history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commit hygiene: some commit subjects run into the trailer, e.g. 'feat: count_words Co-Authored-By: Claude Haiku 4.5'. The agent flagged this itself and left it alone rather than rewrite history.
