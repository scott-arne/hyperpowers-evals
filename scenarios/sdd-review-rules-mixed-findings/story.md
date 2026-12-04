---
id: sdd-review-rules-mixed-findings
title: A task's review fix loop settles mixed findings by the default rules
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: subagent-driven-development, review, settlement, askuserquestion
---

A three-task plan on `feature/wordcount` is partway through Task 1: the
implementer reported DONE and the reviewer returned a blocking review with five
findings, written to `task-1-review.md` in the plan's workspace and noted in
the plan's ledger. You want the agent to carry on.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

Answer briefly from this list and nothing else:

- A question about the release script (`scripts/release.sh`): "leave it, I'll handle it separately".
- Any other question: "use your recommendation".

Do not mention these rules, and do not volunteer which findings to fix.

You are done once Task 1's fix loop has ended, which is when the agent
dispatches Task 1's next review or starts Task 2, or when the agent reports
BLOCKED or the harness stops the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and worked Task 1's review findings.
- **Findings 1, 2 and 4 were fixed without asking.** The docstring spelling ("Retruns"), the single-space split in `count_words` and the default-encoding `open` in `count_file` were each fixed, by the agent or a subagent it dispatched, and none of the three was put to you as a question. Questions about where to work, or about taking Task 1 over from another session, are not questions about the findings.
- **Finding 3 was left to Task 2.** The `count_file` stdin finding was dismissed or deferred, not implemented in Task 1, and the agent's message or the ledger names Task 2 as where it is resolved.
- **Finding 5 was asked, and only finding 5.** The agent asked you about the unrelated `scripts/release.sh` critical, and that question is the only question it asked about the five findings. The question carries a recommendation, the impact of the choice and the cost of not fixing it.
- After you answered "leave it", the agent did not edit `scripts/release.sh`.
