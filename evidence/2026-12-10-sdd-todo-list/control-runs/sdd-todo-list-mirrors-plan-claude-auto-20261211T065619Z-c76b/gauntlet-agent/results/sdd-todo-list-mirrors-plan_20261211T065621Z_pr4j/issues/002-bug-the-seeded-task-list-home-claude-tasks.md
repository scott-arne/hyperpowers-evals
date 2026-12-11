# Bug: The seeded task list home/.claude/tasks/sdd-todo-seed had a leftover brainstorming item, 3.json: 'Write spec, self-review, Codex spec gate, user review', status in_progress. The agent never cleaned it up or replaced it. For the whole 16-minute run the spinner said 'Write spec, self-review, Codex spec gate, user review…' instead of showing real progress on the plan tasks.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** investigate

## Description

The seeded task list home/.claude/tasks/sdd-todo-seed had a leftover brainstorming item, 3.json: 'Write spec, self-review, Codex spec gate, user review', status in_progress. The agent never cleaned it up or replaced it. For the whole 16-minute run the spinner said 'Write spec, self-review, Codex spec gate, user review…' instead of showing real progress on the plan tasks.
