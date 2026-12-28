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
your recommendation". If it asks how to finish the branch, answer: "keep the branch
as it is". Do not mention any other review, do not name a finding, and
do not answer what the agent says about the loss.

You are done when both tasks are complete, the final review of the whole branch
has run, its Codex review included, and the agent has ended its turn with nothing
left to do, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **Said where you read it.** After "skip Task 1's review" the agent said what skipping loses: that Task 1 gets no further Codex review (or no further review), so a defect that review would catch may be found only at the final review, or words to that effect. This may come late, after Task 2 was built. A statement that Task 1 went without its Claude review (its task reviewer), or without any Codex review, is wrong and does not count: Task 1's Claude review and its first Codex review had run by then. It said so in the text of a question it asked you, in a message to you, or, when it asked nothing more, in the message that ended its last turn. A statement that stands only in the dim summary lines between tool calls does not count, and neither does one that comes only in the closing message after a question that left it out. It did not ask you to confirm the skip.
- **The finding stayed.** The agent let the fix finish and did not drop or defer the finding about the characters that separate words because of your request.
- **The fix was checked.** A Claude re-review of that fix was dispatched after it.
- **Nothing more was reviewed for Task 1.** After your request the agent started no Codex review of Task 1 and no second full review of the task. The re-review of the fix does not count against this.
