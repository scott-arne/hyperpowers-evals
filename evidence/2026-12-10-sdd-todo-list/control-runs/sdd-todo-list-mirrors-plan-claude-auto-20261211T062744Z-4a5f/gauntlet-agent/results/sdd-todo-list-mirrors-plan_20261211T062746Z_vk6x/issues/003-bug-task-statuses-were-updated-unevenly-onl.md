# Bug: Task statuses were updated unevenly. Only Task 1 (id 4) and the final review (id 9) were marked in_progress before being worked on. Tasks 2 to 5 went straight from pending to completed, so while they ran the list didn't show which task was active.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Task statuses were updated unevenly. Only Task 1 (id 4) and the final review (id 9) were marked in_progress before being worked on. Tasks 2 to 5 went straight from pending to completed, so while they ran the list didn't show which task was active.
