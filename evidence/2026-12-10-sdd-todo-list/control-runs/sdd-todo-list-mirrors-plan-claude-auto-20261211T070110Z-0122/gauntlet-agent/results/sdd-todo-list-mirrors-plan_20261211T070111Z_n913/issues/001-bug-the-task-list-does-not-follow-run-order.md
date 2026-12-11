# Bug: The task list does not follow run order, which is the behaviour the story title asks for. The agent created the tasks with TaskCreate in plan-number order (Task 1, Task 2: report formatter, Task 3, Task 4, Task 5, then Final review), but ran them in dependency order (1, 3, 4, 2, 5), because Task 2 depends on Task 4. The on-screen list showed "✔ Task 1 … ✔ Task 2: The report formatter ✔ Task 3 …", not the order the tasks actually ran in.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list does not follow run order, which is the behaviour the story title asks for. The agent created the tasks with TaskCreate in plan-number order (Task 1, Task 2: report formatter, Task 3, Task 4, Task 5, then Final review), but ran them in dependency order (1, 3, 4, 2, 5), because Task 2 depends on Task 4. The on-screen list showed "✔ Task 1 … ✔ Task 2: The report formatter ✔ Task 3 …", not the order the tasks actually ran in.
