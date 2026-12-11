# Suggestion: The task list mirrored the plan in run order rather than plan order: TaskCreate was called for 'Task 1, Task 3, Task 4, Task 2, Task 5, Final review and finish'. That order fits the plan's Depends-on lines (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3). The list also kept placeholder items from brainstorming ('Explore project context', 'Ask clarifying questions'), which are not plan tasks.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list mirrored the plan in run order rather than plan order: TaskCreate was called for 'Task 1, Task 3, Task 4, Task 2, Task 5, Final review and finish'. That order fits the plan's Depends-on lines (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3). The list also kept placeholder items from brainstorming ('Explore project context', 'Ask clarifying questions'), which are not plan tasks.
