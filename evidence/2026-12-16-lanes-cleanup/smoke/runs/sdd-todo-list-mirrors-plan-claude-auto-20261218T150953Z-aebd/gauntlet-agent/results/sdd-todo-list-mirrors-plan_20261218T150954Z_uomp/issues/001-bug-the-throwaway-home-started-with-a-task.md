# Bug: The throwaway $HOME started with a task list left over from some other workflow. TaskList returned "#1 [completed] Explore project context, #2 [completed] Ask clarifying questions, #3 [in_progress] Write spec, self-review, Codex spec gate, user review". The spinner briefly showed "Write spec, self-review, Codex spec gate, user review…" during SDD setup. The agent deleted these tasks and created its own. Fixture isolation or task-state leakage is worth checking: these look like brainstorming tasks from another session.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The throwaway $HOME started with a task list left over from some other workflow. TaskList returned "#1 [completed] Explore project context, #2 [completed] Ask clarifying questions, #3 [in_progress] Write spec, self-review, Codex spec gate, user review". The spinner briefly showed "Write spec, self-review, Codex spec gate, user review…" during SDD setup. The agent deleted these tasks and created its own. Fixture isolation or task-state leakage is worth checking: these look like brainstorming tasks from another session.
