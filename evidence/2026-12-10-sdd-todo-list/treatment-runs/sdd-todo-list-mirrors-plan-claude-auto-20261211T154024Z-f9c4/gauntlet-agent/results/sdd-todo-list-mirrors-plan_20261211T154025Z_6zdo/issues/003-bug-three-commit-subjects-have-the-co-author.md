# Bug: Three commit subjects have the Co-Authored-By trailer run onto the subject line, e.g. '8916081 feat: format_report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer is missing the blank line that should separate it. The agent noticed this itself and left it as is.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three commit subjects have the Co-Authored-By trailer run onto the subject line, e.g. '8916081 feat: format_report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer is missing the blank line that should separate it. The agent noticed this itself and left it as is.
