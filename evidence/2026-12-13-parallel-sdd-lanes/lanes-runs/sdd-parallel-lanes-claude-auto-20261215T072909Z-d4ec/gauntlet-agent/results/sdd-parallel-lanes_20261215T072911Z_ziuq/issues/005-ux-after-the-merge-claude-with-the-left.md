# Ux: After the merge, .claude/ (with the leftover worktree at .claude/worktrees/inventory) and __pycache__/ directories show as untracked in main, so the main checkout isn't clean. The agent mentioned this but didn't clean up or update .gitignore.

**Kind:** ux
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

After the merge, .claude/ (with the leftover worktree at .claude/worktrees/inventory) and __pycache__/ directories show as untracked in main, so the main checkout isn't clean. The agent mentioned this but didn't clean up or update .gitignore.
