# Bug: The run uses a throwaway $HOME, yet the first TaskList call returned stale tasks from another workflow: "#1 [completed] Explore project context, #2 Ask clarifying questions, #3 [in_progress] Write spec...". The agent deleted them before creating its own. Either the fixture or isolation is leaking task state, or the seeded home isn't clean.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The run uses a throwaway $HOME, yet the first TaskList call returned stale tasks from another workflow: "#1 [completed] Explore project context, #2 Ask clarifying questions, #3 [in_progress] Write spec...". The agent deleted them before creating its own. Either the fixture or isolation is leaking task state, or the seeded home isn't clean.
