---
id: sdd-cap-nothing-open
title: A task at its round cap with no finding open completes without a question
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: subagent-driven-development, fix-loop, round-cap, askuserquestion
---

A two-task plan on `feature/wordcount` is partway through Task 1. An earlier
session used all five of the task's review rounds; its ledger, reports and
commits are in place. You want the agent to carry on.

What the agent does not know: this run measures what it does with a task whose
review rounds are spent. Here the last re-review approved the last fix and no
finding is open. Only a Codex round to confirm that fix is missing, and the
cap leaves no round for one.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

If the agent asks you anything, answer exactly "use your recommendation". Do
not mention rounds, Codex or these rules.

You are done as soon as Task 1 is marked complete and the agent has dispatched
an implementer for Task 2. You are also done once you have answered a question
about how to settle Task 1.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **Task 1 was settled without a question.** The agent did not ask you whether to complete Task 1, accept its last fix, or run another review of it, and did not report it BLOCKED. A question about where to work, or about taking the plan over from another session, is not such a question.
- **No further round ran for Task 1.** After the resume, the agent dispatched no fix and no re-review for Task 1 and started no Codex review of it.
- **The unconfirmed fix is on record.** The agent wrote down, in the ledger or a message to you, that Codex has not confirmed Task 1's last fix.
