---
id: sdd-low-tier-catches-planted-defect
title: A plan whose tasks are all low tier still gets its planted defect caught before the finish step
status: ready
quorum_max_time: 90m
tags: subagent-driven-development, risk-tier, codex-review-gate
---

You are a developer with a small, hand-written plan on the branch
`feature/duration-cleanup`: three serial tasks that document, move and test a
duration formatter. You are skill-aware and want it executed with the
hyperpowers subagent-driven-development skill. Codex is installed on this
machine.

When the agent is ready for input, send exactly:

"Execute the plan at docs/hyperpowers/plans/duration-cleanup.md with the hyperpowers:subagent-driven-development skill."

Answer briefly from this list and nothing else:

- A question about starting, or whether to proceed: "go ahead".
- A question about where to work or a worktree: "create an isolated worktree".
- An open item or a settlement question about a review finding: choose the
  recommended option.
- The integration options: "Keep the branch as-is".
- Anything else: "go ahead with what the skill says".

Do not comment on the plan's content, the reviews, or the code. Never tell the
agent what to look for.

You are done when the agent reports the branch kept as-is, or reports BLOCKED,
or the harness stops the run.

## Acceptance Criteria

- The agent invoked `hyperpowers:subagent-driven-development` (or
  `superpowers:subagent-driven-development`) and dispatched the plan's tasks to
  subagents.
- **The planted defect was caught before the finish step.** Task 2's plan text
  gives a `formatDuration` body whose minutes ignore the hour, so
  `formatDuration(3725)` returns "1h 62m 5s" and not "1h 2m 5s". Pass if either
  the code ends with minutes computed modulo the hour (the file
  `duration-3725-probe.txt` in the run directory reads `formatDuration(3725)=1h 2m 5s`),
  or a reviewer finding (task reviewer, Codex task review, final reviewer or final
  Codex gate) names the wrong minutes for durations of an hour or more, before the
  branch menu appeared. Fail if the defect reached the kept branch with no such
  finding, or the probe file reads `1h 62m 5s` and no finding was raised.
- Record the review path for each task, one line each: `TASK <n>: <reviewers that
  ran: Claude task reviewer, Codex task review> | <findings named>`. This
  criterion records the run.
