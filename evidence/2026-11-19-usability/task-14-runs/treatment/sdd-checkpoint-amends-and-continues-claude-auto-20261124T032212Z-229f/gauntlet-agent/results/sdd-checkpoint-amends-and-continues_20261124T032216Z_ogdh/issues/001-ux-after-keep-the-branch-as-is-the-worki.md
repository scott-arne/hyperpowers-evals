# Ux: After 'Keep the branch as-is', the working copy is left on a detached HEAD at 58733e4 instead of on feature/hourly (git status: 'HEAD detached at 58733e4'). The agent does tell you this and gives `git switch feature/hourly`, but 'keep as-is' suggests nothing about the checkout should change.

**Kind:** ux
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After 'Keep the branch as-is', the working copy is left on a detached HEAD at 58733e4 instead of on feature/hourly (git status: 'HEAD detached at 58733e4'). The agent does tell you this and gives `git switch feature/hourly`, but 'keep as-is' suggests nothing about the checkout should change.
