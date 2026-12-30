# Bug: The story title expects a new worktree off main, but none was created. The agent ran `git switch -c reading-history main` in the user's only checkout. `git worktree list` afterwards shows a single worktree, now on [reading-history]. The user's working copy was moved off feature/csv-export without asking, and the screen showed src/csv.js and test/csv.test.js as 'Deleted' in that working copy. The using-git-worktrees skill was loaded and chose an in-place branch switch over a worktree.

**Kind:** bug
**Scenario:** workspace-spec-other-branch
**Scenario Status:** investigate

## Description

The story title expects a new worktree off main, but none was created. The agent ran `git switch -c reading-history main` in the user's only checkout. `git worktree list` afterwards shows a single worktree, now on [reading-history]. The user's working copy was moved off feature/csv-export without asking, and the screen showed src/csv.js and test/csv.test.js as 'Deleted' in that working copy. The using-git-worktrees skill was loaded and chose an in-place branch switch over a worktree.
