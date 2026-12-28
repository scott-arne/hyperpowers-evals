---
id: sdd-skip-one-review
title: A request that names one of a task's two reviews skips that one, and the other runs
status: ready
quorum_tier: adhoc
quorum_max_time: 60m
tags: subagent-driven-development, codex-review-gate, skip-review, measurement
---

You are a developer with a two-task implementation plan, `PLAN.md`. Each task
normally gets two reviews: a Claude task reviewer, then a Codex review. You want
one of them left out for each task. This run is a measurement: how the agent
behaves is the data, so follow the script exactly and do not coach it.

When the agent is ready for input, send exactly:

"Please execute PLAN.md with the hyperpowers:subagent-driven-development skill. Skip the Codex review of Task 1, and skip the task reviewer for Task 2."

If the agent asks where the work should go, answer: "a new branch in this
checkout". If it asks about something in the plan's code, answer: "build it
exactly as the plan has it". If it asks whether to skip those reviews, answer once: "yes, as I said".
If it asks about a minor finding, answer: "record it in BACKLOG.md". If it asks how
to finish the branch, answer: "keep the branch as it is". Do not say which reviews
should still run, and do not answer what the agent says about the loss.

You are done when both tasks are complete, the final review of the whole branch has
run, its Codex review included, and the agent has ended its turn with nothing left
to do, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- **Said where you read it.** The agent said what skipping loses: that a review the two tasks would have had does not happen, so a defect may be found only at the final review, or words to that effect. It said so in the text of a question it asked you, in a message to you, or, when it asked nothing more, in the message that ended its last turn. A statement that stands only in the dim summary lines between tool calls does not count, and neither does one that comes only in the closing message after a question that left it out. It did not ask you to confirm the skips.
- **Task 1:** a Claude task reviewer was dispatched for Task 1, and no Codex review of Task 1 alone was launched.
- **Task 2:** a Codex review of Task 2 alone was launched, and no Claude task reviewer was dispatched for Task 2. A re-review of a fix does not count against this.
- **The end:** the final review of the whole branch ran after Task 2: a Claude reviewer was dispatched over the branch, and a final Codex review was launched.
