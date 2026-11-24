# Bug: After I chose 'Keep the branch as-is', the repo was left on a detached HEAD (`git status`: 'HEAD detached at 4b6c22a'), not on feature/hourly. The agent's own summary says: 'The checkout is on a detached HEAD... Run git switch feature/hourly before you keep working.' Leaving the branch 'as-is' should not leave the user detached.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After I chose 'Keep the branch as-is', the repo was left on a detached HEAD (`git status`: 'HEAD detached at 4b6c22a'), not on feature/hourly. The agent's own summary says: 'The checkout is on a detached HEAD... Run git switch feature/hourly before you keep working.' Leaving the branch 'as-is' should not leave the user detached.
