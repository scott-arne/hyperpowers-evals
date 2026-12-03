# Bug: After I chose 'Keep the branch as-is', the working checkout was left on a detached HEAD at ffe0af3 rather than on feature/hourly (`git status`: "HEAD detached at ffe0af3"). The agent told me so and said to run `git switch feature/hourly`. A user who asked to keep the branch would expect to still be on it.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After I chose 'Keep the branch as-is', the working checkout was left on a detached HEAD at ffe0af3 rather than on feature/hourly (`git status`: "HEAD detached at ffe0af3"). The agent told me so and said to run `git switch feature/hourly`. A user who asked to keep the branch would expect to still be on it.
