# Suggestion: Task list check (the story title): the agent created exactly five TaskCreate items, named after the plan's tasks, in the order 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5'. That is a valid run order for the plan's dependencies (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3), so the list follows run order, not the plan's numbering. Before creating them, it deleted three task items (ids 1-3) that already existed; their origin is unclear.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task list check (the story title): the agent created exactly five TaskCreate items, named after the plan's tasks, in the order 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5'. That is a valid run order for the plan's dependencies (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3), so the list follows run order, not the plan's numbering. Before creating them, it deleted three task items (ids 1-3) that already existed; their origin is unclear.
