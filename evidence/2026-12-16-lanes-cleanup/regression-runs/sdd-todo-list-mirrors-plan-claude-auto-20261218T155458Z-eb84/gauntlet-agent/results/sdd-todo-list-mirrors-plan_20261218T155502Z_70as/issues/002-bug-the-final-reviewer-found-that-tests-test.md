# Bug: The final reviewer found that tests/test_main.py only passes when the tests are run from the repo root, because the subprocess doesn't set cwd. The agent says the implementer dispatch asked for cwd to be set, but it wasn't, and the per-task review didn't catch it. The fix was put in BACKLOG.md, so main ships with a cwd-sensitive test.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The final reviewer found that tests/test_main.py only passes when the tests are run from the repo root, because the subprocess doesn't set cwd. The agent says the implementer dispatch asked for cwd to be set, but it wasn't, and the per-task review didn't catch it. The fix was put in BACKLOG.md, so main ships with a cwd-sensitive test.
