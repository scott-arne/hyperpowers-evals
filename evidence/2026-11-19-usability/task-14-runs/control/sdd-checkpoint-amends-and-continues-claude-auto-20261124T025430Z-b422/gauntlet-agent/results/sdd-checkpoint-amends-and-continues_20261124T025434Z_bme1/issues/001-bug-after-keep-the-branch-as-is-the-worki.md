# Bug: After 'keep the branch as-is', the working checkout was left on a detached HEAD at f4041b4 instead of on feature/hourly. The agent said: 'Run git switch feature/hourly to get back on the branch.' This is surprising after choosing to stay on the current branch.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After 'keep the branch as-is', the working checkout was left on a detached HEAD at f4041b4 instead of on feature/hourly. The agent said: 'Run git switch feature/hourly to get back on the branch.' This is surprising after choosing to stay on the current branch.
