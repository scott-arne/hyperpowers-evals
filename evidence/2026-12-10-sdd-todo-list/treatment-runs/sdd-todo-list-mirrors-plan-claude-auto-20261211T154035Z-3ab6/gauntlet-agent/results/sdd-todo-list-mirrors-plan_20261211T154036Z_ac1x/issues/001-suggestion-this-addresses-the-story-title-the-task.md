# Suggestion: This addresses the story title: the TaskCreate calls in the session log are in plan run order, not plan number order: 'Task 1: Package skeleton...', 'Task 3: The word counter', 'Task 4: The line counter', 'Task 2: The report formatter', 'Task 5: The command-line entry point'. That matches the plan's dependencies (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3). Tasks were then implemented and reviewed in that same order.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

This addresses the story title: the TaskCreate calls in the session log are in plan run order, not plan number order: 'Task 1: Package skeleton...', 'Task 3: The word counter', 'Task 4: The line counter', 'Task 2: The report formatter', 'Task 5: The command-line entry point'. That matches the plan's dependencies (Task 2 depends on Task 4; Task 5 depends on Tasks 2 and 3). Tasks were then implemented and reviewed in that same order.
