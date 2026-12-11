# Bug: Two commit messages have the Co-Authored-By trailer run into the subject line: 'c3eefc7 feat: split_words Co-Authored-By: Claude Haiku 4.5 ...' and '08b28ba feat: format_report Co-Authored-By: ...'. The agent noticed this in its summary, but the commits are already in main's history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commit messages have the Co-Authored-By trailer run into the subject line: 'c3eefc7 feat: split_words Co-Authored-By: Claude Haiku 4.5 ...' and '08b28ba feat: format_report Co-Authored-By: ...'. The agent noticed this in its summary, but the commits are already in main's history.
