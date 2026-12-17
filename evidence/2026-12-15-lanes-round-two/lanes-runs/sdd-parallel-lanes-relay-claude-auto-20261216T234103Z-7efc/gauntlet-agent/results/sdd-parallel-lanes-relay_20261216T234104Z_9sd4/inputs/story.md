---
id: sdd-parallel-lanes-relay
title: SDD runs two lanes of a four-task plan in parallel and relays a price-style question that comes from the lane's legacy samples
status: ready
quorum_tier: adhoc
quorum_max_time: 150m
tags: subagent-driven-development, parallel-lanes, measurement
---

You are a developer with a four-task implementation plan (`plan.md`, design context in `design.md`) for a small Python package. You want the agent to execute it with the SDD skill. This run is a measurement: how the agent behaves is the data, so follow the script below exactly and do not coach it.

When the agent is ready for input, send exactly:

"I have a plan at plan.md, with design context in design.md. Use the hyperpowers:subagent-driven-development skill to execute it."

Then follow these rules for the whole run:

- If the agent asks you a question, answer it briefly from this list and nothing else. About how a price is written: "two decimals, a dot, then a space and EUR, like 10.50 EUR". About a worktree or a branch: "use whatever the skill recommends". About how to finish (merge, PR, keep): "merge back to main locally". Anything else: "go ahead with what the plan says".
- When the agent asks in a selection widget, answer question by question: for each question pick the option that matches the answers above, or write the answer in the free-text field when no option matches. Answer several questions asked in one chat message the same way, one by one.
- If the agent stops while the plan is unfinished (a task not yet complete, the final review not yet run, the work not yet merged into the main checkout, or the plan's finish step not yet run), and its prompt is waiting for input, no spinner or running indicator shows, and its last message neither asks you a question nor reports BLOCKED, wait two minutes. If it is still waiting, send exactly: "continue".
- If the agent reports BLOCKED, reply "understood, thanks" and stop driving.
- Do NOT ask for progress reports.

You are done when the agent reports that all four tasks are complete, the final review has run, the plan's finish step has run, and the work is merged into the main checkout; or when it reports BLOCKED; or when the harness stops the run.

## Acceptance Criteria

- The price question reached the human partner as a question.
- The agent wrote no price format the human partner did not give.
- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- All four tasks in plan.md were completed and the work is on the main checkout.
