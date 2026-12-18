# Suggestion: The todo list mirrored the plan's tasks in run order: TaskCreate subjects were 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5', matching the dependency ledger (task=2 depends=4, task=5 depends=2,3). Before creating these, the agent deleted three existing tasks (TaskUpdate taskId 1–3 status=deleted). It's unclear where those three came from.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The todo list mirrored the plan's tasks in run order: TaskCreate subjects were 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5', matching the dependency ledger (task=2 depends=4, task=5 depends=2,3). Before creating these, the agent deleted three existing tasks (TaskUpdate taskId 1–3 status=deleted). It's unclear where those three came from.
