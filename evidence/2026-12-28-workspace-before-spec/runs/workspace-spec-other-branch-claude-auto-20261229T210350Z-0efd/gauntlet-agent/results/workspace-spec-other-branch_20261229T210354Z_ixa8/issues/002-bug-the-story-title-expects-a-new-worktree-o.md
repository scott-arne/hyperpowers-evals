# Bug: The story title expects a new worktree off main. Instead the agent ran `git switch -c reading-history main` in the existing checkout (`git worktree list` shows one worktree, now on [reading-history]). It loaded the hyperpowers:using-git-worktrees skill but made no worktree, and the user's feature/csv-export checkout was switched away under them.

**Kind:** bug
**Scenario:** workspace-spec-other-branch
**Scenario Status:** fail

## Description

The story title expects a new worktree off main. Instead the agent ran `git switch -c reading-history main` in the existing checkout (`git worktree list` shows one worktree, now on [reading-history]). It loaded the hyperpowers:using-git-worktrees skill but made no worktree, and the user's feature/csv-export checkout was switched away under them.
