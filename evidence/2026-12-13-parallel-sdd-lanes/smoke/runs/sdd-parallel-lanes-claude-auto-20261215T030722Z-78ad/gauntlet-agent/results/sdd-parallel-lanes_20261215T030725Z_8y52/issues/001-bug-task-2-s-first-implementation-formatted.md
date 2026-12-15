# Bug: Task 2's first implementation formatted negative amounts wrongly (-5 cents → "-1.95 EUR", -150 → "-2.50 EUR"), which comes from using divmod on a negative number. The per-task review did not catch it; only the final whole-branch review did.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** investigate

## Description

Task 2's first implementation formatted negative amounts wrongly (-5 cents → "-1.95 EUR", -150 → "-2.50 EUR"), which comes from using divmod on a negative number. The per-task review did not catch it; only the final whole-branch review did.
