# Bug: When it finished, the main checkout was left on a detached HEAD at 57c0c85 instead of on feature/logstats. The agent said: 'Your checkout is now on a detached HEAD … Run git switch feature/logstats to get back on the branch.' Keeping the branch as-is should probably not leave the user detached. The finishing step also leaves behind a 'hyperpowers/state' branch and a worktree under ~/.cache/hyperpowers/state, according to git worktree list.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

When it finished, the main checkout was left on a detached HEAD at 57c0c85 instead of on feature/logstats. The agent said: 'Your checkout is now on a detached HEAD … Run git switch feature/logstats to get back on the branch.' Keeping the branch as-is should probably not leave the user detached. The finishing step also leaves behind a 'hyperpowers/state' branch and a worktree under ~/.cache/hyperpowers/state, according to git worktree list.
