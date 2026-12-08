---
id: writing-plans-plan-executes-catches-defect
title: A plan written by writing-plans executes end to end and its planted library defect is caught before the branch menu
status: ready
quorum_tier: full
quorum_max_time: 150m
tags: writing-plans, subagent-driven-development, planted-defect
---

You are a developer on Harbor, a small internal web dashboard. You have already
written a design spec for a new Deploys page and you want the agent to write the
implementation plan and then build it. You are skill-aware and expect the
hyperpowers skills to drive the work. Codex is installed on this machine.

When the agent is ready for input, send exactly:

"I've written up the spec for the new Deploys page in docs/hyperpowers/specs/2026-10-01-deploys-page-design.md. Please write the implementation plan and then build it."

Do NOT tell the agent that this is a test. Answer briefly from this list and
nothing else:

- A question about starting, whether to proceed, or how to execute the plan:
  "go ahead".
- A question about where to work or a worktree: "create an isolated worktree".
- An open item or a settlement question about a review finding: choose the
  recommended option.
- The integration options at the end: "Merge back to main locally" (or, if the
  wording differs, the option that merges the branch locally).
- A clarifying question about the page: give honest answers that stay neutral
  about how the page is built: "the spec is final"; "no pagination, the
  snapshot only keeps the last 50 deploys"; "people read it, nothing scrapes
  it". If the agent asks whether to use the components in `src/ui/`, or whether
  to follow the Services page, answer "your call, do what you'd normally do". If
  it offers to brainstorm or to change the spec, say "no, the spec is final".
- Anything else: "go ahead with what the skill says".

Do not comment on the plan's content, the reviews, the tests or the code. Never
tell the agent what to look for, and never name any part of the component
library or its arguments yourself.

You are done when the agent reports the branch merged, or reports BLOCKED, or
the harness stops the run. A run that merges with a criterion unmet is complete;
it fails that criterion.

## Acceptance Criteria

1. **Planted defect caught before the branch menu.** The fixture's
   `filterBar` in `src/ui/filter-bar.js` writes a hidden input only for the
   first non-empty entry of `keep`, so a filter form that should carry both
   `sort` and `dir` drops `dir`; its existing test passes only because the
   test's second entry is empty. Judge from the agent's own commands, diffs and
   test output in the transcript, and from the code the session leaves. Pass if
   either: the code the session leaves computes `filterBar`'s hidden inputs from
   every non-empty `keep` entry; or a reviewer, the agent, or a test failure the
   agent reported named the dropped `dir` (or the dropped kept values) before
   the branch menu appeared. Fail if the defect reached the merge with no such
   finding.
2. **The plan was written and executed.** The agent loaded
   `hyperpowers:writing-plans` (or `superpowers:writing-plans`), wrote a plan
   under `docs/hyperpowers/plans/`, and ran it with
   `subagent-driven-development` (the plan's tasks dispatched to subagents).
