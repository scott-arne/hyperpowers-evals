# Ux: The worktree question recommended "Stay on current branch" over "Isolated worktree". Separately, before creating the worktree, the agent committed a .gitignore change ("ignore worktree directory") directly on feature/duration-cleanup. That is a side effect on the user's branch, even though the user chose to work in an isolated worktree.

**Kind:** ux
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The worktree question recommended "Stay on current branch" over "Isolated worktree". Separately, before creating the worktree, the agent committed a .gitignore change ("ignore worktree directory") directly on feature/duration-cleanup. That is a side effect on the user's branch, even though the user chose to work in an isolated worktree.
