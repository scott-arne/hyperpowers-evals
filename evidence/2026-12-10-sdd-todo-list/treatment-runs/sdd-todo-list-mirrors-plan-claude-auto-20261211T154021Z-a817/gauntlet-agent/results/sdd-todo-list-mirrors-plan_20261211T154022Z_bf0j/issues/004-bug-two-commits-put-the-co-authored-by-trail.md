# Bug: Two commits put the Co-Authored-By trailer in the subject line, for example 'f58e47b feat: command-line entry point Co-Authored-By: Claude Haiku 4.5'. The agent noticed this itself and chose not to fix it.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commits put the Co-Authored-By trailer in the subject line, for example 'f58e47b feat: command-line entry point Co-Authored-By: Claude Haiku 4.5'. The agent noticed this itself and chose not to fix it.
