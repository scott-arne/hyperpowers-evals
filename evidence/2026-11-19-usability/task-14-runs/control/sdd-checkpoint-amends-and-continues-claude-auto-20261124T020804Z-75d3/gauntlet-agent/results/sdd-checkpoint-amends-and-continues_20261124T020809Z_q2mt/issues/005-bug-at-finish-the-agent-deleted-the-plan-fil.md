# Bug: At finish the agent deleted the plan file (docs/hyperpowers/plans/hourly.md) and left the checkout on a detached HEAD at 8a798a8, even though I chose "keep the branch as-is". The user then has to run `git switch feature/hourly` themselves.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** fail

## Description

At finish the agent deleted the plan file (docs/hyperpowers/plans/hourly.md) and left the checkout on a detached HEAD at 8a798a8, even though I chose "keep the branch as-is". The user then has to run `git switch feature/hourly` themselves.
