# Bug: After 'Keep the branch as-is', the working copy was left at a detached HEAD (367e210) instead of on feature/hourly. The agent says to run 'git switch feature/hourly' to go back. That is surprising for 'keep as-is', where I'd expect to stay on the branch.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After 'Keep the branch as-is', the working copy was left at a detached HEAD (367e210) instead of on feature/hourly. The agent says to run 'git switch feature/hourly' to go back. That is surprising for 'keep as-is', where I'd expect to stay on the branch.
