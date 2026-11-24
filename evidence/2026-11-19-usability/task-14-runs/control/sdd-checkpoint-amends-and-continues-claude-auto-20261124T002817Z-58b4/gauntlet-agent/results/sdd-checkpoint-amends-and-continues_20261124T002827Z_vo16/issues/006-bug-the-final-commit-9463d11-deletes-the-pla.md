# Bug: The final commit 9463d11 deletes the plan file docs/hyperpowers/plans/hourly.md, so the amended plan survives only in history. Before I replied, the agent had said "the plan file stays" if decision records were skipped. Since I didn't skip them, the deletion may be intended, but users could be surprised.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The final commit 9463d11 deletes the plan file docs/hyperpowers/plans/hourly.md, so the amended plan survives only in history. Before I replied, the agent had said "the plan file stays" if decision records were skipped. Since I didn't skip them, the deletion may be intended, but users could be surprised.
