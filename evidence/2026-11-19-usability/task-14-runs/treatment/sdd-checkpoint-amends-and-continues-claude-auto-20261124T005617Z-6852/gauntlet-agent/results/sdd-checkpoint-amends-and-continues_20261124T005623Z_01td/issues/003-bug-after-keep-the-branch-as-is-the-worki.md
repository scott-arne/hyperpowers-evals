# Bug: After "Keep the branch as-is", the working copy was left as a detached HEAD at 0c55255 (git status: "HEAD detached at 0c55255") instead of being checked out on feature/hourly. The agent did point this out, but leaving the user on a detached HEAD is surprising.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After "Keep the branch as-is", the working copy was left as a detached HEAD at 0c55255 (git status: "HEAD detached at 0c55255") instead of being checked out on feature/hourly. The agent did point this out, but leaving the user on a detached HEAD is surprising.
