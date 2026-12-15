# Bug: While the agent was setting up the workspace, the spinner label read 'Write spec, self-review, Codex spec gate, user review…', which is not one of the plan's tasks. The log shows the agent called TaskList and deleted three pre-existing tasks (IDs 1-3) before creating the five plan tasks. It looks like stale or seeded tasks leaked into the session's task list.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

While the agent was setting up the workspace, the spinner label read 'Write spec, self-review, Codex spec gate, user review…', which is not one of the plan's tasks. The log shows the agent called TaskList and deleted three pre-existing tasks (IDs 1-3) before creating the five plan tasks. It looks like stale or seeded tasks leaked into the session's task list.
