# Bug: The agent made a branch in the first checkout (`git switch -c feature/reading-history main`) instead of a new worktree. The user's checkout is now off feature/csv-export.

**Kind:** bug
**Scenario:** workspace-spec-other-branch
**Scenario Status:** fail

## Description

The agent made a branch in the first checkout (`git switch -c feature/reading-history main`) instead of a new worktree. The user's checkout is now off feature/csv-export.
