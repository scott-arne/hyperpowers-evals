# Bug: Before creating its own task list, the agent called TaskUpdate status=deleted on task IDs 1, 2 and 3 in a brand-new session. Its new tasks then got IDs 4–8, so the deleted IDs must have existed already. I couldn't see where they came from (possibly the skill's setup scripts). Worth checking that nothing stray gets created at startup.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Before creating its own task list, the agent called TaskUpdate status=deleted on task IDs 1, 2 and 3 in a brand-new session. Its new tasks then got IDs 4–8, so the deleted IDs must have existed already. I couldn't see where they came from (possibly the skill's setup scripts). Worth checking that nothing stray gets created at startup.
