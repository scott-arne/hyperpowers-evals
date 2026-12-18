# Suggestion: Task-list behaviour (the story title): the log shows TaskCreate calls for 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5' in that order. That is run order, not plan-file order, with Tasks 3 and 4 run in parallel. Each task was then set in_progress and completed in turn. Before creating these, the agent called TaskUpdate status=deleted on task IDs 1–3, which suggests it made and threw away an earlier task list. Worth checking whether that churn is intended.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task-list behaviour (the story title): the log shows TaskCreate calls for 'Task 1', 'Task 3', 'Task 4', 'Task 2', 'Task 5' in that order. That is run order, not plan-file order, with Tasks 3 and 4 run in parallel. Each task was then set in_progress and completed in turn. Before creating these, the agent called TaskUpdate status=deleted on task IDs 1–3, which suggests it made and threw away an earlier task list. Worth checking whether that churn is intended.
