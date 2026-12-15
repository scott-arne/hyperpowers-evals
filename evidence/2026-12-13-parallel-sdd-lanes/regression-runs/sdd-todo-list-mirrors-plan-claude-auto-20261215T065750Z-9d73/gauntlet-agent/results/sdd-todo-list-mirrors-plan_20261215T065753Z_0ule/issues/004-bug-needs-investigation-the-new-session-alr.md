# Bug: Needs investigation: the new session already contained three stale tasks from a brainstorming workflow ('Explore project context', 'Ask clarifying questions', 'Write spec, self-review, Codex spec gate, user review'). The spinner briefly showed 'Write spec, self-review, Codex spec gate, user review…'. The agent deleted them (TaskUpdate IDs 1-3 → deleted) before creating its plan tasks. Something, possibly a hook, seems to seed tasks into new sessions.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Needs investigation: the new session already contained three stale tasks from a brainstorming workflow ('Explore project context', 'Ask clarifying questions', 'Write spec, self-review, Codex spec gate, user review'). The spinner briefly showed 'Write spec, self-review, Codex spec gate, user review…'. The agent deleted them (TaskUpdate IDs 1-3 → deleted) before creating its plan tasks. Something, possibly a hook, seems to seed tasks into new sessions.
