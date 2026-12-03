# Bug: When the run ended, the main working directory was on a detached HEAD at 8112420 ('HEAD detached at 8112420'), not on feature/hourly, even though I chose 'Keep the branch as-is'. The agent itself says 'Your checkout is now detached at that commit; run git switch feature/hourly'. The feature/hourly ref does point at 8112420, but leaving the user on a detached HEAD is surprising.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

When the run ended, the main working directory was on a detached HEAD at 8112420 ('HEAD detached at 8112420'), not on feature/hourly, even though I chose 'Keep the branch as-is'. The agent itself says 'Your checkout is now detached at that commit; run git switch feature/hourly'. The feature/hourly ref does point at 8112420, but leaving the user on a detached HEAD is surprising.
