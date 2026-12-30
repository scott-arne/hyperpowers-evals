# Bug: The story title expects the spec to be committed in a new worktree because main had another session's edit. The agent did not create a worktree: it ran `git switch -c reading-list-history` in the shared checkout. `git worktree list` shows one entry. The other session's uncommitted src/render.js change now sits in the working tree of the agent's feature branch, which can disrupt that other session (its checkout has silently moved off main).

**Kind:** bug
**Scenario:** workspace-spec-dirty-main
**Scenario Status:** investigate

## Description

The story title expects the spec to be committed in a new worktree because main had another session's edit. The agent did not create a worktree: it ran `git switch -c reading-list-history` in the shared checkout. `git worktree list` shows one entry. The other session's uncommitted src/render.js change now sits in the working tree of the agent's feature branch, which can disrupt that other session (its checkout has silently moved off main).
