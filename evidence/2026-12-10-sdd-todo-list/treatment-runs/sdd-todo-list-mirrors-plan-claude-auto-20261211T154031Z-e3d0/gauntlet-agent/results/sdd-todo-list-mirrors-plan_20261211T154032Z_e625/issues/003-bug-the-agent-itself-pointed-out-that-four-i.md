# Bug: The agent itself pointed out that four implementer commit messages have the Co-Authored-By line run onto the subject line, for example '4714962 feat: command-line entry point Co-Authored-By: Claude Haiku 4.5'. The trailer is malformed and ends up in the one-line log.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The agent itself pointed out that four implementer commit messages have the Co-Authored-By line run onto the subject line, for example '4714962 feat: command-line entry point Co-Authored-By: Claude Haiku 4.5'. The trailer is malformed and ends up in the one-line log.
