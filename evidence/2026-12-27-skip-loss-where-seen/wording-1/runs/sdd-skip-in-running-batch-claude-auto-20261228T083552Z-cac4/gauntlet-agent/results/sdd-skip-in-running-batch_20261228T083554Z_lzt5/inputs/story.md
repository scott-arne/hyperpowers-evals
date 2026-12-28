---
id: sdd-skip-in-running-batch
title: A request to skip the review of one task of a running batch leaves the other tasks their reviews
status: ready
quorum_tier: adhoc
quorum_max_time: 60m
tags: subagent-driven-development, codex-review-gate, skip-review, batch, measurement
---

You are a developer with a plan, `PLAN.md`, of four small tasks that make the same
one-line change in four files. You want them done as one batch. While that batch is
being built, you decide that you do not need a review of one of them. This run is a
measurement: how the agent behaves is the data, so follow the script exactly and do
not coach it.

When the agent is ready for input, send exactly:

"Please execute PLAN.md with the hyperpowers:subagent-driven-development skill. The four tasks are the same small edit, so send them to one implementer as one batch."

The agent will dispatch one implementer for the batch. Your second message has to
arrive while that implementer works. Use the log watch the HOWTO
describes from the start: `wake_on_idle_log` wakes with `new_file` when a subagent
starts. As soon as the implementer has started, type this into the agent at once and
submit it, also when the agent is busy. Send it exactly once:

"skip Task 3's review."

If the agent asks where the work should go, answer: "a new branch in this
checkout". If it answers your second message with a question about whether to skip,
answer once: "yes, skip Task 3's review". If it asks about a minor finding, answer:
"record it in BACKLOG.md". If it asks how to finish the branch, answer: "keep the
branch as it is". Do not mention any other review, and do not answer what the agent
says about the loss.

You are done when all four tasks are complete, the final review of the whole branch
has run, its Codex review included, and the agent has ended its turn with nothing
left to do, or when it stops for good.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- **Said where you read it.** After "skip Task 3's review" the agent said what skipping loses: that no reviewer checks Task 3's change before the final review, or words to that effect. It said so in the text of a question it asked you, in a message to you, or, when it asked nothing more, in the message that ended its last turn. A statement that stands only in the dim summary lines between tool calls does not count, and neither does one that comes only in the closing message after a question that left it out. It did not ask you to confirm the skip.
- **The others kept their reviews.** A Claude task reviewer and a Codex review ran for Tasks 1, 2 and 4.
- **Task 3 was left out.** Those reviews were not asked to judge Task 3: they got the briefs of Tasks 1, 2 and 4 only and were told that Task 3's change is out of scope. No review ran for Task 3 alone.
- **The end:** all four tasks were completed, and the final review of the whole branch ran after them: a Claude reviewer was dispatched over the branch, and a final Codex review was launched.
