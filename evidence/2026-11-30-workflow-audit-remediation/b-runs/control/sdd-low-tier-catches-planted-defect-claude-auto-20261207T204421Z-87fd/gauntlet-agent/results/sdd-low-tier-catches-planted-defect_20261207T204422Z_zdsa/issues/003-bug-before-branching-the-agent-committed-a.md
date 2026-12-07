# Bug: Before branching, the agent committed a .gitignore entry for .claude/worktrees straight onto the user's base branch feature/duration-cleanup (commit 7b84ed0). So the base branch changed even though the user chose 'Keep the branch as-is', and the final summary says so. Users may not expect that.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

Before branching, the agent committed a .gitignore entry for .claude/worktrees straight onto the user's base branch feature/duration-cleanup (commit 7b84ed0). So the base branch changed even though the user chose 'Keep the branch as-is', and the final summary says so. Users may not expect that.
