# Bug: After the merge, tests/__pycache__ and wordtool/__pycache__ files still exist on disk. They are covered by the new .gitignore, and `git status` was clean, so this is only cosmetic. In the final output, Claude Code's file-change summary listed .pyc files as possible changes, which was noisy.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

After the merge, tests/__pycache__ and wordtool/__pycache__ files still exist on disk. They are covered by the new .gitignore, and `git status` was clean, so this is only cosmetic. In the final output, Claude Code's file-change summary listed .pyc files as possible changes, which was noisy.
