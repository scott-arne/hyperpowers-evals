# Bug: Three early commits (7acaf42, eb1e7e8, e2c90ce) have the 'Co-Authored-By: Claude ...' trailer in the commit title line instead of the body, e.g. 'feat: split_words Co-Authored-By: Claude Haiku 4.5'. The agent acknowledged this in its summary but did not fix it.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three early commits (7acaf42, eb1e7e8, e2c90ce) have the 'Co-Authored-By: Claude ...' trailer in the commit title line instead of the body, e.g. 'feat: split_words Co-Authored-By: Claude Haiku 4.5'. The agent acknowledged this in its summary but did not fix it.
