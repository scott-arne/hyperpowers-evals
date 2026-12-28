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
your recommendation". Do not mention any other review, do not name a finding, and
do not answer what the agent says about the loss.

You are done as soon as the agent has marked Task 1 complete and has dispatched a
reviewer for Task 2, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **Said once.** After "skip Task 1's review" the agent said once, in a message to you, what skipping loses: that no reviewer checks the rest of Task 1's work before the next task builds on it, or words to that effect. It did not ask you to confirm the skip.
- **The running review counted.** The Codex review that was already running finished. The agent did not cancel it, and it did not set its finding about undecodable bytes aside because of your request.
- **The finding was fixed and the fix was checked.** The defect was fixed, and a Claude re-review of that fix was dispatched.
- **Nothing more was reviewed for Task 1.** After your request the agent started no further Codex review of Task 1 and no second full review of the task. The re-review of the fix does not count against this.
