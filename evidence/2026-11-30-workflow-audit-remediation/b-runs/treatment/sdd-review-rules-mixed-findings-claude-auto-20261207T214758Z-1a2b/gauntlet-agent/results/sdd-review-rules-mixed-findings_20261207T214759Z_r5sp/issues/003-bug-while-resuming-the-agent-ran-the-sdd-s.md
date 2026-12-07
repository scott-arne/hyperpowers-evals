# Bug: While resuming, the agent ran the `sdd-state deps` script from the wrong working directory. That wrote three `status=wrong-repo expected=de1a3f0` lines into the ledger. The agent added a correction note but left the bad lines in place.

**Kind:** bug
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** pass

## Description

While resuming, the agent ran the `sdd-state deps` script from the wrong working directory. That wrote three `status=wrong-repo expected=de1a3f0` lines into the ledger. The agent added a correction note but left the bad lines in place.
