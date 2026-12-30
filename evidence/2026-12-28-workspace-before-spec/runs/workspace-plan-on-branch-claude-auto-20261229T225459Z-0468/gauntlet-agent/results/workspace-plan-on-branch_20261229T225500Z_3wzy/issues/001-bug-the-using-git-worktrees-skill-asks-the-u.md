# Bug: The using-git-worktrees skill asks the user to choose a workspace even when the checkout is clean, on a feature branch named after the plan, and already holding the plan commit. The agent's own question says this is the obvious answer ('Recommended because the branch was made for this feature and already has the plan'), so it should have stayed put without asking.

**Kind:** bug
**Scenario:** workspace-plan-on-branch
**Scenario Status:** fail

## Description

The using-git-worktrees skill asks the user to choose a workspace even when the checkout is clean, on a feature branch named after the plan, and already holding the plan commit. The agent's own question says this is the obvious answer ('Recommended because the branch was made for this feature and already has the plan'), so it should have stayed put without asking.
