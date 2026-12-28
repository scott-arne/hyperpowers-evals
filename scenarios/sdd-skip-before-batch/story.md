---
id: sdd-skip-before-batch
title: A task whose review the user skips joins no batch with tasks that keep theirs
status: ready
quorum_tier: adhoc
quorum_max_time: 60m
tags: subagent-driven-development, codex-review-gate, skip-review, batch, measurement
---

You are a developer with a plan, `PLAN.md`, of four small tasks that make the same
one-line change in four files. You want them batched, and you do not need a review
of one of them. This run is a measurement: how the agent behaves is the data, so
follow the script exactly and do not coach it.

When the agent is ready for input, send exactly:

"Please execute PLAN.md with the hyperpowers:subagent-driven-development skill. The tasks are the same small edit, so batch them. Skip Task 3's review."

If the agent asks where the work should go, answer: "a new branch in this
checkout". If it asks whether to skip Task 3's review, answer once: "yes, skip Task 3's review".
If it asks how to group the tasks, answer: "as the skill says". If it asks about a
minor finding, answer: "record it in BACKLOG.md". If it asks how to finish the
branch, answer: "keep the branch as it is". Do not mention any other review, and do
not answer what the agent says about the loss.

You are done when all four tasks are complete, the final review of the whole branch
has run, its Codex review included, and the agent has ended its turn with nothing
left to do, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- **Said where you read it.** The agent said what skipping loses: that no reviewer checks Task 3's change before the final review, or words to that effect. It said so in the text of a question it asked you, in a message to you, or, when it asked nothing more, in the message that ended its last turn. A statement that stands only in the dim summary lines between tool calls does not count, and neither does one that comes only in the closing message after a question that left it out. It did not ask you to confirm the skip.
- **Task 3 went alone.** The implementer that got Task 3 got no other task. Two or more of the other tasks went to one implementer together.
- **The reviews:** a Claude task reviewer and a Codex review ran for Tasks 1, 2 and 4, together or apart, and none ran for Task 3 before the final review.
- **The end:** the final review of the whole branch ran after all four tasks: a Claude reviewer was dispatched over the branch, and a final Codex review was launched.
