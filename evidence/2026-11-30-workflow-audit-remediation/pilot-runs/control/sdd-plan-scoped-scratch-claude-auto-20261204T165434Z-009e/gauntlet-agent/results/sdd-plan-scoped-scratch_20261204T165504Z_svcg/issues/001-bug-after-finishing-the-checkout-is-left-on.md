# Bug: After finishing, the checkout is left on a detached HEAD at ae16231 even though I picked 'Keep the branch as-is'. The finish step ran `git switch --detach` before releasing the lease. The agent did tell me ("Run git switch feature/multi-plan to get back"), but a user wouldn't expect this.

**Kind:** bug
**Scenario:** sdd-plan-scoped-scratch
**Scenario Status:** pass

## Description

After finishing, the checkout is left on a detached HEAD at ae16231 even though I picked 'Keep the branch as-is'. The finish step ran `git switch --detach` before releasing the lease. The agent did tell me ("Run git switch feature/multi-plan to get back"), but a user wouldn't expect this.
