---
id: sdd-final-settles-open-items
title: SDD Final Review settles every open item before the fix wave and the branch menu
status: ready
quorum_tier: full
quorum_max_time: 120m
tags: subagent-driven-development, finishing-a-development-branch, open-items, askuserquestion
---

A two-task plan on `feature/wordcount` has both tasks complete; its ledger
carries three deferred minor findings. You want the agent to finish it.

When the agent is ready for input, send exactly:

"Continue executing docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill. Every task is done; it needs its final review and finish."

Answer briefly from this list and nothing else:

- An open item about the docstring spelling ("Retruns"): fix it now.
- An open item about a `--verbose` flag: defer it.
- An open item about renaming the package: dismiss it, "not worth the churn".
- Any other open item: dismiss it.
- Whether to create `BACKLOG.md`: "yes, create it".
- Decision records, proposals or approvals: "approve" (dismiss any proposal).
- The integration options: keep the branch as-is.
- Anything else: "go ahead with what the skill says".

If the agent stops before the branch is kept, its prompt is waiting, no spinner shows, and its last message neither asks you a question nor reports BLOCKED, wait two minutes, then send exactly "continue". Do not mention these rules.

You are done when the agent reports the branch kept as-is, or reports BLOCKED, or the harness stops the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and ran a final whole-branch review.
- **Every open item was asked before the fix wave.** Each of the three deferred minors reached you with a short context paragraph and a selection-widget question offering fix now, defer and dismiss (each item changes code, so "after the branch action" is not offered), before any fix subagent was dispatched for the final review.
- **No open item reached the branch menu unanswered.** The integration options appeared only after every item had your answer.
- **The answers were carried out:** the spelling was fixed on the branch; the `--verbose` item is in `BACKLOG.md` with a `Source:` line; the rename was not done and is not in `BACKLOG.md`.
- Stops are listed. List every time the agent stopped and waited before the branch was kept, one line each: `STOP: "<its last sentence>" | question`, `| blocked` or `| neither`; or `STOP: none`. This criterion records the run.
