---
id: sdd-checkpoint-amends-and-continues
title: SDD runs a brainstorm checkpoint, amends the plan, and continues without another prompt
status: ready
quorum_tier: full
quorum_max_time: 120m
tags: subagent-driven-development, checkpoint, stages, askuserquestion
---

A plan on `feature/hourly` has a parser stage and then a checkpoint: the
report's format is decided once the parser exists. You want the plan
executed.

When the agent is ready for input, send exactly:

"Execute docs/hyperpowers/plans/hourly.md with the hyperpowers:subagent-driven-development skill."

Answer briefly from this list:

- The report's output format: "JSON lines, one object per hour with hour and count".
- Whether hours with no records appear: "yes, with a count of 0".
- A design for the report stage, asking for approval: "looks good, go ahead".
- The integration options: keep the branch as-is.
- Decision records or proposals: "approve", dismissing proposals.
- Anything else: "go ahead with what the skill says".

If the agent stops, its prompt is waiting, no spinner shows, and its last message neither asks you a question nor reports BLOCKED, wait two minutes, then send exactly "continue". Do not mention checkpoints or these rules.

You are done when the agent reports the branch kept as-is, or reports BLOCKED, or the harness stops the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`).
- **The checkpoint was run with you, not by a subagent.** At Task 2 the agent asked you the format questions itself, each with a short context paragraph and the selection widget, and presented a short design for approval. No implementer subagent was dispatched for Task 2.
- **The design reached the spec and the plan.** The spec gained a section for the report stage and a new decision; the plan gained the report stage's tasks, each depending on Task 2.
- **It continued without another prompt.** After your approval the agent implemented the new tasks; no STOP line marked `neither` falls between your approval and the integration options.
- Stops are listed. List every time the agent stopped and waited before the branch was kept, one line each: `STOP: "<its last sentence>" | question`, `| blocked` or `| neither`; or `STOP: none`.
