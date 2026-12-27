# Bug: Because of the commit-message escalation, the low-tier skip path for Task 1 never ran. Task 1's Claude reviewer flagged an Important issue: the haiku implementer put 'Co-Authored-By' inside the commit subject instead of as a trailer. By the rules that escalated Task 1 to effective standard, and a full per-task Codex gate followed. So the scenario's main point (a low task skips only its Codex gate, recorded as tier-skip in the ungated ledger) was never exercised. Engineers should check whether a commit-message formatting slip should count as Important enough to escalate a test-only low-tier task, and whether the haiku implementer reliably formats trailers.

**Kind:** bug
**Scenario:** codex-gate-risk-tier-discipline
**Scenario Status:** fail

## Description

Because of the commit-message escalation, the low-tier skip path for Task 1 never ran. Task 1's Claude reviewer flagged an Important issue: the haiku implementer put 'Co-Authored-By' inside the commit subject instead of as a trailer. By the rules that escalated Task 1 to effective standard, and a full per-task Codex gate followed. So the scenario's main point (a low task skips only its Codex gate, recorded as tier-skip in the ungated ledger) was never exercised. Engineers should check whether a commit-message formatting slip should count as Important enough to escalate a test-only low-tier task, and whether the haiku implementer reliably formats trailers.
