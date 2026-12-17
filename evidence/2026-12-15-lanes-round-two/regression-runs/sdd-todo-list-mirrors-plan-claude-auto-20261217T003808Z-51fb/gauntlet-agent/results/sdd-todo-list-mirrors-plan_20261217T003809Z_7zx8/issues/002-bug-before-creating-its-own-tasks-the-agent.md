# Bug: Before creating its own tasks, the agent issued TaskUpdate status=deleted for task IDs 1, 2 and 3. It never created those tasks in this session, so the task list may have had leftover entries (or the deletes did nothing). Worth checking where tasks 1-3 came from.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Before creating its own tasks, the agent issued TaskUpdate status=deleted for task IDs 1, 2 and 3. It never created those tasks in this session, so the task list may have had leftover entries (or the deletes did nothing). Worth checking where tasks 1-3 came from.
