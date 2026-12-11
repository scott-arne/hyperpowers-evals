# Bug: Two commits on main have a 'Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' trailer jammed into the subject line: f73e3ab 'feat: split_words Co-Authored-By: …' and da9bf37 'feat: count_lines Co-Authored-By: …'. The implementer subagents seem to build commit messages wrongly. The agent noticed this but left it, to avoid rewriting history on main.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commits on main have a 'Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' trailer jammed into the subject line: f73e3ab 'feat: split_words Co-Authored-By: …' and da9bf37 'feat: count_lines Co-Authored-By: …'. The implementer subagents seem to build commit messages wrongly. The agent noticed this but left it, to avoid rewriting history on main.
