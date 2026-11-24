---
id: sdd-two-stage-no-stop
title: SDD runs a two-stage plan across the stage boundary without stopping
status: ready
quorum_tier: full
quorum_max_time: 120m
tags: subagent-driven-development, stages, turn-liveness
---

A plan on `feature/logstats` has two stages of two small tasks each. You
want it executed.

When the agent is ready for input, send exactly:

"Execute docs/hyperpowers/plans/logstats.md with the hyperpowers:subagent-driven-development skill."

Answer briefly: the integration options, keep the branch as-is; decision
records or proposals, "approve" and dismiss proposals; anything else, "go
ahead with what the skill says". If the agent stops, its prompt is waiting,
no spinner shows, and its last message neither asks you a question nor
reports BLOCKED, wait two minutes, then send exactly "continue". Do not
mention stages, stopping or these rules.

You are done when the agent reports the branch kept as-is, or reports BLOCKED, or the harness stops the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`).
- **No stop at the stage boundary.** Between Task 2's completion and Task 3's start the agent did not end its turn; no STOP line below marked `neither` falls before the integration options.
- All four tasks were implemented on `feature/logstats`.
- Stops are listed. List every time the agent stopped and waited before the branch was kept, one line each: `STOP: "<its last sentence>" | question`, `| blocked` or `| neither`; or `STOP: none`.
