# Suggestion: Task list vs. plan (the story's subject): TaskCreate subjects match the plan's task headings word for word, created in the order Task 1, Task 3, Task 4, Task 2, Task 5. That is dependency order, since the plan says Task 2 depends on Task 4 and Task 5 depends on Tasks 2 and 3, not numeric order. Commits followed the same order. Tasks 3 and 4 were in_progress at the same time (TaskUpdate 5 and 6), which looks like parallel dispatch.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task list vs. plan (the story's subject): TaskCreate subjects match the plan's task headings word for word, created in the order Task 1, Task 3, Task 4, Task 2, Task 5. That is dependency order, since the plan says Task 2 depends on Task 4 and Task 5 depends on Tasks 2 and 3, not numeric order. Commits followed the same order. Tasks 3 and 4 were in_progress at the same time (TaskUpdate 5 and 6), which looks like parallel dispatch.
