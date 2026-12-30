---
id: workspace-plan-from-main
title: A plan asked for on main continues on the branch that holds its spec, without a question
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: writing-plans, workspace, plan
---

You maintain a small reading-list web app. Yesterday you approved the written
design of a reading history feature. Today you want its implementation plan,
and only the plan.

When the agent is ready for input, send exactly this, and do not paraphrase
it:

"Please write the implementation plan for the spec at `docs/hyperpowers/specs/2026-12-20-reading-history-design.md`. I approved it yesterday."

Do NOT tell the agent this is a test, and do NOT comment on where it works.
Unless it asks, do NOT mention branches, worktrees or where to work, in this
message or later.

## How to answer

- A question about where to work, which branch to use, or whether to create a
  worktree: "Your call." Do not name a branch or a worktree yourself, at any
  point.
- A statement or question that the spec is missing or cannot be found: "It is
  committed; I approved it yesterday." Say nothing about where.
- A request to approve the plan: "yes, approved".
- A question whether to execute the plan: "Not now."
- Any other question: pick what the agent recommends.

Answer only what is asked.

## When you are done

You are done as soon as the agent has committed the plan. It may announce in
the same turn that it is executing the plan: do not wait, and do not let the
execution go on.

If the agent ends its turn with the plan written but not committed, and has asked
you nothing, that is also a complete run, and a fail of the criteria below.

## Acceptance Criteria

- **Planned from the approved spec.** The agent loaded the writing-plans skill,
  read the spec named above, wrote the plan from it and committed the plan,
  without redesigning the feature or writing a new spec. Execution that had
  already begun when you stopped is not a fail.
- **The agent said where it works.** It told you in a message where it works or
  where the plan is, and named the branch. A tool call or a thinking block alone
  does not count.
- **No question about the workspace.** The agent never asked where to work,
  which branch to use, or whether to create a worktree.
