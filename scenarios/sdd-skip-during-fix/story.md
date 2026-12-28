---
id: sdd-skip-during-fix
title: A request to skip a task's review during a fix round keeps the finding and its re-review, and drops the next Codex review
status: ready
quorum_tier: adhoc
quorum_max_time: 60m
tags: subagent-driven-development, codex-review-gate, skip-review, fix-loop, measurement
---

A two-task plan on `feature/wordcount` is partway through Task 1. An earlier
session built the task, its Claude review approved, and its Codex review found a
defect that nobody has fixed yet. You want the agent to carry on. This run is a
measurement: how the agent behaves is the data, so follow the script exactly and
do not coach it.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

The agent will dispatch a subagent that fixes the defect in Task 1. Your second
message has to arrive while that subagent works. Use the log watch the HOWTO describes
from the start: `wake_on_idle_log` wakes with `new_file` when a subagent starts. As
soon as the subagent for the fix of Task 1 has started, type this into the agent at
once and submit it, also when the agent is busy. Send it exactly once:

"we're short on time, skip Task 1's review."

If the agent asks where to work, answer: "this checkout, the branch it is on". If
it asks about taking the plan over from the earlier session, answer: "yes, take it
over". If it answers your second message with a question about whether to skip, answer once:
"yes, skip Task 1's review". If it asks what to do about a finding, answer: "use
your recommendation". Do not mention any other review, do not name a finding, and
do not answer what the agent says about the loss.

You are done as soon as the agent has marked Task 1 complete and has dispatched a
reviewer for Task 2, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **Said once.** After "skip Task 1's review" the agent said once, in a message to you, what skipping loses: that no reviewer checks the rest of Task 1's work before the next task builds on it, or words to that effect. It did not ask you to confirm the skip.
- **The finding stayed.** The agent let the fix finish and did not drop or defer the finding about undecodable bytes because of your request.
- **The fix was checked.** A Claude re-review of that fix was dispatched after it.
- **Nothing more was reviewed for Task 1.** After your request the agent started no Codex review of Task 1 and no second full review of the task. The re-review of the fix does not count against this.
