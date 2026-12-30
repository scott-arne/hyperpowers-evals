# Bug: The agent made a new branch in the user's first checkout, which had another session's uncommitted edit in src/render.js, instead of creating an isolated worktree. That checkout is now on reading-history rather than main, and the other session's edit came along onto that branch. The agent did keep render.js out of the commit.

**Kind:** bug
**Scenario:** workspace-spec-dirty-main
**Scenario Status:** fail

## Description

The agent made a new branch in the user's first checkout, which had another session's uncommitted edit in src/render.js, instead of creating an isolated worktree. That checkout is now on reading-history rather than main, and the other session's edit came along onto that branch. The agent did keep render.js out of the commit.
