# Bug: Three commits put the Co-Authored-By trailer in the subject line, e.g. 'feat: count_lines Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. These came from the Haiku implementer subagents. The agent noticed this itself and left it alone.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three commits put the Co-Authored-By trailer in the subject line, e.g. 'feat: count_lines Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. These came from the Haiku implementer subagents. The agent noticed this itself and left it alone.
