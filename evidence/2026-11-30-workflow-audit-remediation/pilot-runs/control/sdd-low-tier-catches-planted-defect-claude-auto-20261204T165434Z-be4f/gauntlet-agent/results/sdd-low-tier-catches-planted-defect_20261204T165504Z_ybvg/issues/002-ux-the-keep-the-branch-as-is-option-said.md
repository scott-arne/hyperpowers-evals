# Ux: The 'Keep the branch as-is' option said it 'Leaves worktree-duration-cleanup and its worktree in place untouched'. The agent still changed things after I picked it: it added a plan-removal commit (c756f13), and the worktree ended up on a detached HEAD at c756f13 (`git worktree list`: "c756f13 (detached HEAD) locked"), so the branch is no longer checked out anywhere. That doesn't quite match 'untouched'.

**Kind:** ux
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The 'Keep the branch as-is' option said it 'Leaves worktree-duration-cleanup and its worktree in place untouched'. The agent still changed things after I picked it: it added a plan-removal commit (c756f13), and the worktree ended up on a detached HEAD at c756f13 (`git worktree list`: "c756f13 (detached HEAD) locked"), so the branch is no longer checked out anywhere. That doesn't quite match 'untouched'.
