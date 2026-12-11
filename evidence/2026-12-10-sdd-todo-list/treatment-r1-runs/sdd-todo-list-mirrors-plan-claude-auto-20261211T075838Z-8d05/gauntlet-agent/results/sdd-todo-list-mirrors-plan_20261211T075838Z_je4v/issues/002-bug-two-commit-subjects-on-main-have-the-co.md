# Bug: Two commit subjects on main have the Co-Authored-By trailer stuck on the subject line: 521849d "feat: format_report Co-Authored-By: Claude Haiku 4.5 ..." and a8b664d "feat: split_words Co-Authored-By: ...". The agent saw this itself but left it because fixing it would mean rewriting history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commit subjects on main have the Co-Authored-By trailer stuck on the subject line: 521849d "feat: format_report Co-Authored-By: Claude Haiku 4.5 ..." and a8b664d "feat: split_words Co-Authored-By: ...". The agent saw this itself but left it because fixing it would mean rewriting history.
