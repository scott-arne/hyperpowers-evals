# Suggestion: The run order and the task list order don't match. The agent ran the tasks in dependency order (1, 3, 4, 2, 5), which is correct because the plan says Task 2 depends on Task 4. But it created the task list in plan-number order (TaskCreate 'Task 1'…'Task 5'), so the list shows plan order, not run order. The story title says the list should mirror the plan's tasks in run order, so whoever owns this measurement may want to check it. Evidence from the TaskUpdate sequence: in_progress ids 4, 6, 7, 5, 8, where 5 is Task 2.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The run order and the task list order don't match. The agent ran the tasks in dependency order (1, 3, 4, 2, 5), which is correct because the plan says Task 2 depends on Task 4. But it created the task list in plan-number order (TaskCreate 'Task 1'…'Task 5'), so the list shows plan order, not run order. The story title says the list should mirror the plan's tasks in run order, so whoever owns this measurement may want to check it. Evidence from the TaskUpdate sequence: in_progress ids 4, 6, 7, 5, 8, where 5 is Task 2.
