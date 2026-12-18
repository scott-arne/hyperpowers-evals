# Ux: Untracked tests/__pycache__/ and wordtool/__pycache__/ are left in git status on main (the repo has no .gitignore). The agent mentioned it. These cache folders also blocked normal worktree removal, so the agent deleted them before removing the worktrees.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Untracked tests/__pycache__/ and wordtool/__pycache__/ are left in git status on main (the repo has no .gitignore). The agent mentioned it. These cache folders also blocked normal worktree removal, so the agent deleted them before removing the worktrees.
