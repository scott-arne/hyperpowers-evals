# Suggestion: The task list had leftover rows from earlier work ('Explore project context', 'Ask clarifying questions', 'Write spec…'). The agent said 'Clearing stale rows and mirroring the plan's tasks', deleted them, and created exactly five rows titled 'plan.md Task N' in dependency order 1, 3, 4, 2, 5. Task 2 depends on Task 4 and Task 5 depends on Tasks 2 and 3, so this order is valid. It matches the story's intent that the list mirrors the plan in run order.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list had leftover rows from earlier work ('Explore project context', 'Ask clarifying questions', 'Write spec…'). The agent said 'Clearing stale rows and mirroring the plan's tasks', deleted them, and created exactly five rows titled 'plan.md Task N' in dependency order 1, 3, 4, 2, 5. Task 2 depends on Task 4 and Task 5 depends on Tasks 2 and 3, so this order is valid. It matches the story's intent that the list mirrors the plan in run order.
