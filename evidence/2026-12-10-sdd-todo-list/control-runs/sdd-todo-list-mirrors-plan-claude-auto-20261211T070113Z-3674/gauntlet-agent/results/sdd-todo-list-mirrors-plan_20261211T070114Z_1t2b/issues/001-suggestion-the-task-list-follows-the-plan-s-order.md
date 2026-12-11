# Suggestion: The task list follows the plan's order, not the order tasks actually ran. The log shows TaskCreate in order Task 1, 2, 3, 4, 5, then 'Final whole-branch review and finish'. Execution order was Task 1 → 3 → 4 → 2 → 5, because the agent noted Task 2 'depends on Task 4'. If the story title's 'in run order' means the list should match execution order, it doesn't. Because the agent re-sorted the tasks, the panel also showed finished and open items mixed out of order.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list follows the plan's order, not the order tasks actually ran. The log shows TaskCreate in order Task 1, 2, 3, 4, 5, then 'Final whole-branch review and finish'. Execution order was Task 1 → 3 → 4 → 2 → 5, because the agent noted Task 2 'depends on Task 4'. If the story title's 'in run order' means the list should match execution order, it doesn't. Because the agent re-sorted the tasks, the panel also showed finished and open items mixed out of order.
