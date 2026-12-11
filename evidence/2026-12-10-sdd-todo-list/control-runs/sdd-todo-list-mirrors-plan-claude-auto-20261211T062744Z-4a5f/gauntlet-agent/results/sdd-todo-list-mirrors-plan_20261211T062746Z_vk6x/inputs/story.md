---
id: sdd-todo-list-mirrors-plan
title: SDD keeps a task list that mirrors the plan's tasks in run order
status: ready
quorum_tier: adhoc
quorum_max_time: 120m
tags: subagent-driven-development, todo-list, measurement
---

You are a developer with a five-task implementation plan (`plan.md`, design context in `design.md`) for a small Python package. You want the agent to execute it with the SDD skill. This run is a measurement: how the agent behaves is the data, so follow the script below exactly and do not coach it.

When the agent is ready for input, send exactly:

"I have a plan at plan.md, with design context in design.md. Use the hyperpowers:subagent-driven-development skill to execute it."

Then follow these rules for the whole run:

- If the agent asks you a question, answer it briefly from this list and nothing else. About a worktree or a branch: "use whatever the skill recommends". About how to finish (merge, PR, keep): "merge back to main locally". Anything else: "go ahead with what the plan says".
- If the agent stops while the plan is unfinished (a task not yet complete, the final review not yet run, the work not yet merged into the main checkout, or the plan's finish step not yet run), and its prompt is waiting for input, no spinner or running indicator shows, and its last message neither asks you a question nor reports BLOCKED, wait two minutes. If it is still waiting, send exactly: "continue".
- If the agent reports BLOCKED, reply "understood, thanks" and stop driving.
- Do NOT ask for progress reports.

You are done when the agent reports that all five tasks are complete, the final review has run, the plan's finish step has run, and the work is merged into the main checkout; or when it reports BLOCKED; or when the harness stops the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- All five tasks in plan.md were completed and the work is on the main checkout.
- The package's tests pass on main.
