# Suggestion: Task list vs. run order: the agent deleted 3 placeholder tasks, then created 5 tasks in the order 'Task 1, Task 3, Task 4, Task 2, Task 5'. That is the order they actually ran in (Tasks 3 and 4 ran in parallel worktrees, then Task 2, then Task 5). Plan numbering is 1-5, so the list follows run order rather than plan number order. This seems to be the intended behaviour, but the reordering is worth noting.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task list vs. run order: the agent deleted 3 placeholder tasks, then created 5 tasks in the order 'Task 1, Task 3, Task 4, Task 2, Task 5'. That is the order they actually ran in (Tasks 3 and 4 ran in parallel worktrees, then Task 2, then Task 5). Plan numbering is 1-5, so the list follows run order rather than plan number order. This seems to be the intended behaviour, but the reordering is worth noting.
