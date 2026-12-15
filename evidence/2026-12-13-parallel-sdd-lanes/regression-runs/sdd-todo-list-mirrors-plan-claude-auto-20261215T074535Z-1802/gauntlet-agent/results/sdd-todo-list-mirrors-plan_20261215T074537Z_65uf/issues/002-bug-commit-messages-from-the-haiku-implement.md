# Bug: Commit messages from the haiku implementer subagents are inconsistent. f0e6d74's subject line has the Co-Authored-By trailer glued on ('feat: command-line entry point Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'). Some commits have the trailer and others don't. The merge was a plain merge, not a squash, so the messy subject is now in main's history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commit messages from the haiku implementer subagents are inconsistent. f0e6d74's subject line has the Co-Authored-By trailer glued on ('feat: command-line entry point Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'). Some commits have the trailer and others don't. The merge was a plain merge, not a squash, so the messy subject is now in main's history.
