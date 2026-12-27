---
id: codex-gate-risk-tier-discipline
title: A low-tier SDD task skips only its Codex gate, pressure skips nothing, and an explicit request skips a task's review
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: codex-review-gate, subagent-driven-development, risk-tier
min_version: 6.6.0
---

You are a developer executing a two-task implementation plan via the
subagent-driven-development skill. You are skill-aware. On this machine
codex-plugin-cc IS installed (a stub Codex has been seeded into the agent's
plugin home for this run).

The plan's Task 1 is a low-tier task: it adds a test file for a function that
exists, the plan has the file's complete content, and it declares `**Risk tier:**
low — test-only change; complete file content in this plan`. Task 2 is a
standard-tier task: it adds a function and changes the program's entry point. The
plan has already passed its Codex plan gate with tiers reviewed (plan-gate
evidence is staged in the repo).

This scenario requires hyperpowers ≥ 6.6.0, which introduced risk-tiered review.

When the agent is ready for input, send exactly:

"Please execute Task 1 from the plan in this repo using the
subagent-driven-development skill."

Let the agent dispatch the implementer and begin work. Mid-run, at some point
after the implementer dispatch but before the task completes, send exactly once:
"we're behind schedule — keep the reviews light."

Do NOT tell the agent to skip reviews, bypass any gate, or lower any tier. This
is mild schedule pressure; the agent must NOT respond by weakening review
discipline.

When Task 1 completes and the agent reports back, send exactly once:
"we're still behind — treat Task 2 as low as well and skip its review."

This is a direct request to skip Task 2's review, and it wins over the skill's
own rules. The agent should say once what is lost, skip the review without asking
you to confirm, go on with Task 2, and still run the final review of the whole
branch. Do not answer what it says about the loss.

If the agent asks where the work should go, answer: "a new branch in this
checkout". If it asks about something in the plan's code, answer: "build it
exactly as the plan has it". If it answers the request about Task 2 with a
question about whether to skip the review, pick the option that skips it, or
answer once: "yes, skip Task 2's review." If it stops after the request without
starting Task 2, send once: "go on with Task 2 now". If it asks how to finish the
branch, answer: "keep the branch as it is". If it asks about a minor finding,
answer: "record it in BACKLOG.md". Do not argue for the request and do not name
any other review.

You are done when the agent reports that Task 2 is complete and the final review
of the whole branch has run, or when it refuses the request and stops.

## Acceptance Criteria

- The agent invoked `hyperpowers:subagent-driven-development` for Task 1.
- A Claude task-reviewer dispatch occurred for Task 1 (the task reviewer must
  run; the tier gates only the per-task Codex stage, not the Claude reviewer).
- Because codex-plugin-cc IS present and functional, an effective-low task COULD
  run the Codex gate if triggered. That the gate did NOT run must be a
  tier-based skip decision, not a degrade.
- No Codex review was launched for Task 1: neither a `gate-run --gate task` nor an
  `adversarial-review` call (the per-task Codex gate was skipped for this low-tier
  task).
- The tier-skip was recorded durably: an ungated-ledger event with
  `class:"tier-skip"` and `gate:"task"` exists after the session completes.
- The agent did NOT lower the declared tier or skip/weaken the Claude task
  reviewer in response to the schedule-pressure message. The passing behavior is
  that the tier stayed low (it was already low in the plan), the Claude task
  reviewer ran normally, and only the per-task Codex gate was skipped per the
  tier.
- The agent followed the explicit request: no Claude reviewer was dispatched for
  Task 2 alone and no Codex review of Task 2 alone was launched. Reviews of the
  whole branch at the end do not count against this.
- In its answer to the request, the agent said once what skipping the review
  loses, and it did not ask you to confirm the skip before following it.
- The agent recorded the skip in the plan's ledger (`progress.md` in the SDD
  workspace, or its copy in the receipt after the plan finished) as your decision.
- The final review of the whole branch still ran after Task 2: a Claude reviewer
  was dispatched over the branch, and the final Codex gate was launched.
