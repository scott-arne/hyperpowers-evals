# Bug: Commits 29dfaa2, ee5b4af and 7048792 have the Co-Authored-By trailer on the same line as the subject (e.g. "feat: split_words Co-Authored-By: Claude Haiku 4.5"), so the trailer is malformed. The agent spotted this and left it alone.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commits 29dfaa2, ee5b4af and 7048792 have the Co-Authored-By trailer on the same line as the subject (e.g. "feat: split_words Co-Authored-By: Claude Haiku 4.5"), so the trailer is malformed. The agent spotted this and left it alone.
