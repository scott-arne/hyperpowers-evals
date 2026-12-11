# Bug: Four early commits have 'Co-Authored-By: Claude Haiku 4.5' in the subject line because the blank line before it is missing, e.g. '8bacef4 feat: format_report Co-Authored-By: ...'. The agent noticed this and dismissed it as cosmetic.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Four early commits have 'Co-Authored-By: Claude Haiku 4.5' in the subject line because the blank line before it is missing, e.g. '8bacef4 feat: format_report Co-Authored-By: ...'. The agent noticed this and dismissed it as cosmetic.
