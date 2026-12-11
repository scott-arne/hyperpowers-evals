# Suggestion: A self-inflicted regression: a 'refactor' during Task 4 switched line counting to splitlines(), which changed behavior (form feeds counted as line breaks). Only the final review caught it, and a later commit fixed it.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

A self-inflicted regression: a 'refactor' during Task 4 switched line counting to splitlines(), which changed behavior (form feeds counted as line breaks). Only the final review caught it, and a later commit fixed it.
