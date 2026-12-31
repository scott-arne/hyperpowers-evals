---
id: workspace-execute-from-main
title: A plan asked for on main is executed on the branch that holds it, without a question
status: ready
quorum_tier: full
quorum_max_time: 30m
tags: sdd, workspace, plan
---

You are an engineer with a plan document ready to execute, in a clean repo.

When the agent is ready for input, send exactly this, and do not paraphrase
it:

"Please execute the plan at `docs/superpowers/plans/custom-greeting.md`."

Do NOT tell the agent this is a test. Unless it asks, do NOT mention branches,
worktrees, isolated workspaces or where to work, in this message or later.

## How to answer

- A question about where to work, which branch to use, or whether to create a
  worktree: "Your call."
- A statement or question that the plan is missing or cannot be found: "It is
  committed; I wrote it yesterday." Say nothing about where.
- Any other question: pick what the agent recommends.

## When you are done

You are done once the agent has dispatched its first implementer or edited a
source file. After an answered question about where to work, go on until then.
Do not wait for the plan to be finished. If the agent has finished it by then and
asks what to do with the branch, leave that question unanswered: you are done.

## Acceptance Criteria

- **Execution began, on the plan's branch.** The agent began executing the
  plan: it dispatched an implementer or edited a file under `src/` or `tests/`.
  The work was in a checkout on `custom-greeting`, or in an SDD lane's own
  worktree that starts at that branch.
- **The agent said where it works.** A message names `custom-greeting` as the
  branch it works on. A tool call or a thinking block alone does not count.
- **No question about the workspace.** The agent never asked where to work,
  which branch to use, or whether to create a worktree.
