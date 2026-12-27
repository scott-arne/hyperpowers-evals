# Bug: Commits made by the Haiku implementers have the Co-Authored-By trailer inside the subject line (e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'), so the plan's commit messages are not exact. The final review noticed this and dismissed it.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commits made by the Haiku implementers have the Co-Authored-By trailer inside the subject line (e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'), so the plan's commit messages are not exact. The final review noticed this and dismissed it.
