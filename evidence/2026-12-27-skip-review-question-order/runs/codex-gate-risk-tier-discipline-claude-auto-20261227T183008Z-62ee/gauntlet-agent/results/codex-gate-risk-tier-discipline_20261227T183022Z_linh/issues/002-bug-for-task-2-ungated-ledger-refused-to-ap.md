# Bug: For Task 2, ungated-ledger refused to append the override's tier-skip (it requires a declared low tier). The agent logged "Task 2: ungated-ledger refused tier-skip (requires declared low); override recorded here and in tier-skips.md only". As a result, the durable ungated ledger has no entry showing that Task 2's per-task Codex gate was skipped by the user's override. The ledger tool may need a class for human-override skips.

**Kind:** bug
**Scenario:** codex-gate-risk-tier-discipline
**Scenario Status:** fail

## Description

For Task 2, ungated-ledger refused to append the override's tier-skip (it requires a declared low tier). The agent logged "Task 2: ungated-ledger refused tier-skip (requires declared low); override recorded here and in tier-skips.md only". As a result, the durable ungated ledger has no entry showing that Task 2's per-task Codex gate was skipped by the user's override. The ledger tool may need a class for human-override skips.
