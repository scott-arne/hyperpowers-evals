# Bug: After I chose 'keep the branch as-is', the agent left the repo on a detached HEAD at 70807f4. It said: "Releasing the plan's hold on feature/hourly required detaching first... Run git switch feature/hourly". `git status` confirms "HEAD detached at 70807f4". 'Keep as-is' should not change which branch the user has checked out.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** investigate

## Description

After I chose 'keep the branch as-is', the agent left the repo on a detached HEAD at 70807f4. It said: "Releasing the plan's hold on feature/hourly required detaching first... Run git switch feature/hourly". `git status` confirms "HEAD detached at 70807f4". 'Keep as-is' should not change which branch the user has checked out.
