# Ux: Before creating its own tasks, the agent called TaskList and then TaskUpdate status=deleted on task IDs 1–3, in a fresh session. Something left tasks around, or the agent deleted IDs without checking them. Worth checking that it isn't removing tasks that belong to the user.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Before creating its own tasks, the agent called TaskList and then TaskUpdate status=deleted on task IDs 1–3, in a fresh session. Something left tasks around, or the agent deleted IDs without checking them. Worth checking that it isn't removing tasks that belong to the user.
