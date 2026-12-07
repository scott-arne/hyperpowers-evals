# Bug: The final summary says 'The worktree is now detached and the branch's lock is released'. But `git worktree list` still shows .claude/worktrees/duration-cleanup as '(detached HEAD) locked'. The message may mean a hyperpowers lock rather than the git worktree lock, but as worded it is misleading.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The final summary says 'The worktree is now detached and the branch's lock is released'. But `git worktree list` still shows .claude/worktrees/duration-cleanup as '(detached HEAD) locked'. The message may mean a hyperpowers lock rather than the git worktree lock, but as worded it is misleading.
