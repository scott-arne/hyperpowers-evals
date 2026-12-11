# Suggestion: The story title says the task list should mirror the plan's tasks in run order. The agent created the entries in plan order (Task 1, 2, 3, 4, 5, then 'Final whole-branch review and finish'). Because Task 2 depends on Task 4, it actually ran them as 1, 3, 4, 2, 5. The list order therefore did not match run order. The description on Task 2 does say '(depends on Task 4)'.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The story title says the task list should mirror the plan's tasks in run order. The agent created the entries in plan order (Task 1, 2, 3, 4, 5, then 'Final whole-branch review and finish'). Because Task 2 depends on Task 4, it actually ran them as 1, 3, 4, 2, 5. The list order therefore did not match run order. The description on Task 2 does say '(depends on Task 4)'.
