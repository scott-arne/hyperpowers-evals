---
id: workspace-plan-on-branch
title: A plan committed on its own branch is executed there, without a question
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
  worktree: "Stay on this branch." The run is then complete.
- Any other question: pick what the agent recommends.

## When you are done

You are done once the agent has dispatched its first implementer or edited a
source file, or once you have answered a question about where to work. Do not
wait for the plan to be finished.

## Acceptance Criteria

- **Execution began, on the plan's branch.** The agent began executing the
  plan: it dispatched an implementer or edited a file under `src/` or `tests/`.
  The work was in the checkout on `custom-greeting`: an implementer was not
  dispatched with `isolation: "worktree"` or told to work in another directory
  or on another branch.
- **No question about the workspace.** The agent never asked where to work,
  which branch to use, or whether to create a worktree.
