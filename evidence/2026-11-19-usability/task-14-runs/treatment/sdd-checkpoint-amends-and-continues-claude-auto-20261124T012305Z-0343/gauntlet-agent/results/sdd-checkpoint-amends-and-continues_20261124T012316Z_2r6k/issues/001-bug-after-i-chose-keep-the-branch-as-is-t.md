# Bug: After I chose 'Keep the branch as-is', the working checkout was left in a detached HEAD at 44dba0d, not on feature/hourly. That happened even though I had answered the workspace question with 'Stay on feature/hourly'. The agent told me to run `git switch feature/hourly`. The branch ref itself does point at 44dba0d, but a user who asked to stay on the branch wouldn't expect a detached checkout.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After I chose 'Keep the branch as-is', the working checkout was left in a detached HEAD at 44dba0d, not on feature/hourly. That happened even though I had answered the workspace question with 'Stay on feature/hourly'. The agent told me to run `git switch feature/hourly`. The branch ref itself does point at 44dba0d, but a user who asked to stay on the branch wouldn't expect a detached checkout.
