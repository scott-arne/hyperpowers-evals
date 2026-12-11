# Bug: The agent said it would run the tasks in the order 1 → 4 → 2 → 3 → 5, but it actually ran 1, 3, 4, 2, 5. Its final summary reports 1, 3, 4, 2, 5. Both orders satisfy the dependencies, but what it announced doesn't match what it did.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The agent said it would run the tasks in the order 1 → 4 → 2 → 3 → 5, but it actually ran 1, 3, 4, 2, 5. Its final summary reports 1, 3, 4, 2, 5. Both orders satisfy the dependencies, but what it announced doesn't match what it did.
