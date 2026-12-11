# Bug: The task list contained three entries that weren't part of this run: 'Explore project context', 'Ask clarifying questions' and 'Write spec, self-review, Codex spec gate, user review'. The agent's own TaskCreate calls got taskIds 4 to 9, so IDs 1 to 3 already existed. They look like leftover brainstorming tasks from the throwaway HOME or the fixture. 'Write spec, self-review, Codex spec gate, user review' still showed ◼ in progress after the run finished ('8/9 tasks done · 1 in progress'). The agent never cleaned up or mentioned these entries.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list contained three entries that weren't part of this run: 'Explore project context', 'Ask clarifying questions' and 'Write spec, self-review, Codex spec gate, user review'. The agent's own TaskCreate calls got taskIds 4 to 9, so IDs 1 to 3 already existed. They look like leftover brainstorming tasks from the throwaway HOME or the fixture. 'Write spec, self-review, Codex spec gate, user review' still showed ◼ in progress after the run finished ('8/9 tasks done · 1 in progress'). The agent never cleaned up or mentioned these entries.
