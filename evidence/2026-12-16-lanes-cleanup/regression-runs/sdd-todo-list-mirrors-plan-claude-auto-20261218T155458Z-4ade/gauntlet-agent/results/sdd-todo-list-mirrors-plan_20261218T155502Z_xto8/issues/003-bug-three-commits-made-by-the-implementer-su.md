# Bug: Three commits made by the implementer subagents have the trailer stuck onto the subject line, e.g. "636086d feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed and left it as is, so the noisy subjects are now on main.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three commits made by the implementer subagents have the trailer stuck onto the subject line, e.g. "636086d feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed and left it as is, so the noisy subjects are now on main.
