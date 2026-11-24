# Ux: The integration step ended with the repo on a detached HEAD at c68b213 instead of on feature/hourly. The final message itself says 'Your checkout is left on a detached HEAD at the branch tip. Run git switch feature/hourly'. A user who picks 'keep the branch as-is' would expect to stay on the branch.

**Kind:** ux
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The integration step ended with the repo on a detached HEAD at c68b213 instead of on feature/hourly. The final message itself says 'Your checkout is left on a detached HEAD at the branch tip. Run git switch feature/hourly'. A user who picks 'keep the branch as-is' would expect to stay on the branch.
