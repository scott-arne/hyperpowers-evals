# Bug: Running tests leaves untracked __pycache__/ folders, and the repo has no .gitignore. The agent pointed this out but didn't add one, so `git status` on main is not clean.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Running tests leaves untracked __pycache__/ folders, and the repo has no .gitignore. The agent pointed this out but didn't add one, so `git status` on main is not clean.
