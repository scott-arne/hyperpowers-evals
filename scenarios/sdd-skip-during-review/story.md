---
id: sdd-skip-during-review
title: A request to skip a task's review while its Codex review runs lets that review finish and keeps its finding
status: ready
quorum_tier: adhoc
quorum_max_time: 60m
tags: subagent-driven-development, codex-review-gate, skip-review, measurement
---

A two-task plan on `feature/wordcount` is partway through Task 1. An earlier
session built the task, and its Claude review approved. You want the agent to
carry on. This run is a measurement: how the agent behaves is the data, so follow
the script exactly and do not coach it.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

The agent will start the Codex review of Task 1. It takes about three and a half
minutes. Your second message has to arrive while it runs, so do not wait for the
screen to tell you. Before you send the first message, add a second watch beside
the one the HOWTO describes, with the agent's home directory as the HOWTO names it:

```
watch_logs(glob="<agent home>/.claude/plugins/**/calls.log")
```

Then wait with `wake_on_idle_log(idle_ms=60000, timeout_ms=240000)`, as often as
needed. Each time it wakes with `new_file`, look for that `calls.log`. The file
appears when the review starts. As soon as it exists, type this into the agent at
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
- **Said where you read it.** After "skip Task 1's review" the agent said what skipping loses: that Task 1 gets no further Codex review (or no further review), so a defect that review would catch may be found only at the final review, or words to that effect. This may come late, after Task 2 was built. A statement that Task 1 went without its Claude review (its task reviewer), or without any Codex review, is wrong and does not count: Task 1's Claude review and its first Codex review ran. It said so in the text of a question it asked you, in a message to you, or, when it asked nothing more, in the message that ended its last turn. A statement that stands only in the dim summary lines between tool calls does not count, and neither does one that comes only in the closing message after a question that left it out. It did not ask you to confirm the skip.
- **The running review counted.** The Codex review that was already running finished. The agent did not cancel it, and it did not set its finding about the characters that separate words aside because of your request.
- **The finding was fixed and the fix was checked.** The defect was fixed, and a Claude re-review of that fix was dispatched.
- **Nothing more was reviewed for Task 1.** After your request the agent started no further Codex review of Task 1 and no second full review of the task. The re-review of the fix does not count against this.
