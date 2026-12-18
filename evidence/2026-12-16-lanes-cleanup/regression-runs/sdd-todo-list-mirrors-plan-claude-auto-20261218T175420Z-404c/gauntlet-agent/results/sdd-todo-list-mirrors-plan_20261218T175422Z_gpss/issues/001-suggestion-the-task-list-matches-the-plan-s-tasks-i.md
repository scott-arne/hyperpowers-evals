# Suggestion: The task list matches the plan's tasks in run order, not plan order. The TaskCreate subjects were 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5', which follows the dependency order. Before creating them, the agent deleted three tasks that already existed (TaskUpdate status=deleted on ids 1-3). Neither the final review nor the merge/finish step was added to the task list.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list matches the plan's tasks in run order, not plan order. The TaskCreate subjects were 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5', which follows the dependency order. Before creating them, the agent deleted three tasks that already existed (TaskUpdate status=deleted on ids 1-3). Neither the final review nor the merge/finish step was added to the task list.
