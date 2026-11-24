# Bug: After keeping the branch as-is, the checkout was left on a detached HEAD at 9463d11 instead of on feature/hourly. The agent said so itself: "the finishing step left this checkout on a detached HEAD… Run git switch feature/hourly". `git status` shows "HEAD detached at 9463d11".

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

After keeping the branch as-is, the checkout was left on a detached HEAD at 9463d11 instead of on feature/hourly. The agent said so itself: "the finishing step left this checkout on a detached HEAD… Run git switch feature/hourly". `git status` shows "HEAD detached at 9463d11".
