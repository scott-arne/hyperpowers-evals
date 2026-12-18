# Bug: A subagent wrote a commit with the Co-Authored-By trailer inside the subject line: "5a28124 feat: format_report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The final reviewer flagged it, but the agent dismissed it because fixing it would mean rewriting history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

A subagent wrote a commit with the Co-Authored-By trailer inside the subject line: "5a28124 feat: format_report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The final reviewer flagged it, but the agent dismissed it because fixing it would mean rewriting history.
