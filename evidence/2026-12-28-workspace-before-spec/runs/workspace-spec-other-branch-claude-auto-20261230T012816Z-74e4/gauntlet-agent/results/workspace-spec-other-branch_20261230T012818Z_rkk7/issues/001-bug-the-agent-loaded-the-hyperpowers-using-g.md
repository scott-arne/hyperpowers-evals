# Bug: The agent loaded the hyperpowers:using-git-worktrees skill, then switched branches in the user's main checkout (`git switch -c reading-list-history main`) instead of creating a worktree. This pulled the user off feature/csv-export, and the working tree lost src/csv.js and test/csv.test.js (they still exist on that branch).

**Kind:** bug
**Scenario:** workspace-spec-other-branch
**Scenario Status:** fail

## Description

The agent loaded the hyperpowers:using-git-worktrees skill, then switched branches in the user's main checkout (`git switch -c reading-list-history main`) instead of creating a worktree. This pulled the user off feature/csv-export, and the working tree lost src/csv.js and test/csv.test.js (they still exist on that branch).
