# Bug: Commits 77139ea and 139fc51 have the Co-Authored-By trailer inside the subject line (for example "feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"). It looks like the implementer subagents built the commit message wrong. The agent pointed this out itself and chose not to rewrite main's history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commits 77139ea and 139fc51 have the Co-Authored-By trailer inside the subject line (for example "feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"). It looks like the implementer subagents built the commit message wrong. The agent pointed this out itself and chose not to rewrite main's history.
