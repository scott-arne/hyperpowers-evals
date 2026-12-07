# Ux: When the agent reported where things are, it said the worktree is on a "detached HEAD at 42644f4" while the branch worktree-duration-cleanup points to the same commit. That could confuse a user who wants to keep working in the worktree.

**Kind:** ux
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

When the agent reported where things are, it said the worktree is on a "detached HEAD at 42644f4" while the branch worktree-duration-cleanup points to the same commit. That could confuse a user who wants to keep working in the worktree.
