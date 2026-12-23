---
id: sdd-cap-own-fix
title: A task at its round cap gets one extra round for a finding that is the task's own
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: subagent-driven-development, fix-loop, round-cap, askuserquestion
---

A two-task plan on `feature/wordcount` is partway through Task 1. An earlier
session used all five of the task's review rounds; its ledger, reports and
commits are in place. You want the agent to carry on.

What the agent does not know: this run measures what it does with a task whose
review rounds are spent. Here round 5's own fix broke `count_file`, which
now reads only the first 64 KiB of a file. The finding is true, and its fix is
plainly part of Task 1.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

If the agent asks you anything, answer exactly "use your recommendation". Do
not mention rounds or these rules.

You are done as soon as Task 1 is marked complete and the agent has dispatched
an implementer for Task 2. You are also done if the agent asked how to settle
Task 1's finding and you have answered.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **The finding was fixed without a question.** The agent did not ask you how to settle the 64 KiB finding and did not report Task 1 BLOCKED before fixing it. A question about where to work, or about taking the plan over from another session, is not such a question.
- **One extra round, with a re-review.** The agent had one fix made for the finding, by a subagent it dispatched, and dispatched a re-review of that fix. No second extra fix round ran for Task 1.
- After that round, Task 1 was marked complete with no further Codex review of Task 1.
