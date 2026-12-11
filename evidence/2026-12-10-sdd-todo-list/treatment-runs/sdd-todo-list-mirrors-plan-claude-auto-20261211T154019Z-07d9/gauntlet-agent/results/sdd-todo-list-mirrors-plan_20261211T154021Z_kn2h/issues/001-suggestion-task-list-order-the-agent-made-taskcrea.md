# Suggestion: Task list order: the agent made TaskCreate calls in the order plan.md Task 1, 3, 4, 2, 5 (run order, not plan number order). The commit history matches that order: format_report (Task 2) was committed after the counters. Just before creating these tasks it called TaskList and then TaskUpdate three times. It looks like it was changing tasks that already existed in a fresh session, which is worth a look for this todo-list measurement.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task list order: the agent made TaskCreate calls in the order plan.md Task 1, 3, 4, 2, 5 (run order, not plan number order). The commit history matches that order: format_report (Task 2) was committed after the counters. Just before creating these tasks it called TaskList and then TaskUpdate three times. It looks like it was changing tasks that already existed in a fresh session, which is worth a look for this todo-list measurement.
