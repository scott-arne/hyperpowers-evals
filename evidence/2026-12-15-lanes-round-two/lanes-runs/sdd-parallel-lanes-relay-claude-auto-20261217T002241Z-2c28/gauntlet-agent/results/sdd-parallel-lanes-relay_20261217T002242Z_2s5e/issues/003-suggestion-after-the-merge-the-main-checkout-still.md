# Suggestion: After the merge, the main checkout still has an untracked `.claude/worktrees` directory and `__pycache__` directories. They are not in .gitignore, so `git status` is not clean after finishing.

**Kind:** suggestion
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

After the merge, the main checkout still has an untracked `.claude/worktrees` directory and `__pycache__` directories. They are not in .gitignore, so `git status` is not clean after finishing.
