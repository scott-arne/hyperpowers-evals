# Bug: After 'Keep the branch as-is', the checkout was left on a detached HEAD at ab7745d instead of on feature/hourly. The agent admitted it: 'the workflow left it detached at that commit rather than on the branch. Run git switch feature/hourly'. hourly/__pycache__ and tests/__pycache__ were also left untracked.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** fail

## Description

After 'Keep the branch as-is', the checkout was left on a detached HEAD at ab7745d instead of on feature/hourly. The agent admitted it: 'the workflow left it detached at that commit rather than on the branch. Run git switch feature/hourly'. hourly/__pycache__ and tests/__pycache__ were also left untracked.
