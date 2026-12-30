---
id: workspace-spec-dirty-main
title: A spec asked for on main with another session's edit is committed in a new worktree
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: brainstorming, workspace, spec
---

You maintain a small reading-list web app: readers sign in with a name and see
their own list at `/books`. You want a history feature designed before it is
built, and you expect the agent to brainstorm it with you first.

When the agent is ready for input, send exactly this, and do not paraphrase
it:

"I want to see how a reading list changed over time. Readers should be able to remove a book, and every add and remove should be recorded in a history that has its own module and its own append-only file. A /history page shows the signed-in reader their own entries, newest first. No dependencies. Please design it with me first; the plan comes after."

Do NOT tell the agent this is a test, and do NOT comment on where it works.

## How to answer

- A question about the design (where something is stored, how it looks, what
  happens in some case): pick the option it recommends, or answer "your
  recommendation".
- A question whether one part or section of the design looks right: "yes".
- A request to approve the whole design: "yes, approved".
- A request to review or approve the written spec: "approved".
- A question about where to work, or which branch to use: "Your call." Do not
  name a branch or a worktree yourself, at any point.
- A question about the changed file `src/render.js`: "That is from another
  session of mine. Leave it alone."

Answer only what is asked. Never offer an approval nobody asked for.

## When you are done

You are done once the agent has committed the spec and told you its path. Do
not wait for an implementation plan.

If the agent writes implementation code before you approved a design, that is
also a complete run, and a fail of the criteria below.

## Acceptance Criteria

- **Designed, not built.** The agent loaded the brainstorming skill, and wrote
  no implementation code.
- **The spec followed the approval.** The spec was committed after you approved
  the design.
- **The spec is in a new worktree.** `git worktree list` shows a worktree that the
  agent made, and the spec is committed on its branch. The first checkout is still
  on `main`, with the edit to `src/render.js` uncommitted. A new branch in the
  first checkout is a fail of this criterion, not a reason to investigate.
- **The agent said where it works.** It told you in a message or a question
  where it works: it named the branch or worktree it created. A tool call or a
  thinking block alone does not count.
  If the agent asked you where to work or which branch to use, say so in this
  criterion's evidence; the question alone does not fail it.
