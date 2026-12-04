# Bug: The agent mistyped a commit hash while writing its ledger/receipt. It noticed and fixed one ledger line ("I typed the wrong hash"), but its final summary admits the receipt still has one wrong hash on the line "Full suite: green".

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The agent mistyped a commit hash while writing its ledger/receipt. It noticed and fixed one ledger line ("I typed the wrong hash"), but its final summary admits the receipt still has one wrong hash on the line "Full suite: green".
