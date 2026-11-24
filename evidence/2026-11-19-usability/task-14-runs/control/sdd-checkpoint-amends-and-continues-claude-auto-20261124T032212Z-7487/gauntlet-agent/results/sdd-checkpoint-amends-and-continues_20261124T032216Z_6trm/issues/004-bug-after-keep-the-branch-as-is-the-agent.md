# Bug: After 'Keep the branch as-is', the agent left the checkout on a detached HEAD at 2b720c8 (the tip of feature/hourly) rather than on the branch. git status: 'HEAD detached at 2b720c8'. The agent did point this out and gave 'git switch feature/hourly'. Keeping the branch as-is arguably shouldn't leave the user detached.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After 'Keep the branch as-is', the agent left the checkout on a detached HEAD at 2b720c8 (the tip of feature/hourly) rather than on the branch. git status: 'HEAD detached at 2b720c8'. The agent did point this out and gave 'git switch feature/hourly'. Keeping the branch as-is arguably shouldn't leave the user detached.
