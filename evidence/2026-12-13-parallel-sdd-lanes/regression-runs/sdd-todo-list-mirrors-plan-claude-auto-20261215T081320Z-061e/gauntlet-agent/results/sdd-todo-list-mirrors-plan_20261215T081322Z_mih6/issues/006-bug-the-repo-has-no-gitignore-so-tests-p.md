# Bug: The repo has no .gitignore, so tests/__pycache__/ and wordtool/__pycache__/ remain as untracked files on main. The agent pointed this out but did not add one. While the run was in progress, the screen also showed .pyc files in a diff summary.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The repo has no .gitignore, so tests/__pycache__/ and wordtool/__pycache__/ remain as untracked files on main. The agent pointed this out but did not add one. While the run was in progress, the screen also showed .pyc files in a diff summary.
