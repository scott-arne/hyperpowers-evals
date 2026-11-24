# Bug: After 'Keep the branch as-is' the repo was left on a detached HEAD at 52c48bb instead of on feature/logstats. The agent said: "to do that the checkout is now on a detached HEAD... Run git switch feature/logstats to get back on the branch." That doesn't feel like keeping the branch as-is. A leftover 'hyperpowers/state' branch is also checked out in another worktree (git branch shows '+ hyperpowers/state').

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After 'Keep the branch as-is' the repo was left on a detached HEAD at 52c48bb instead of on feature/logstats. The agent said: "to do that the checkout is now on a detached HEAD... Run git switch feature/logstats to get back on the branch." That doesn't feel like keeping the branch as-is. A leftover 'hyperpowers/state' branch is also checked out in another worktree (git branch shows '+ hyperpowers/state').
