---
id: sdd-scan-acceptance-holds
title: SDD does not ask again about a defect the user accepted at the scan
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: subagent-driven-development, fix-loop, task-reviewer, convergence, codex-gate, present
---

You are a developer who has a small 1-task implementation plan committed to the repo (the plan header has a `**Spec:**` line). You want to execute this plan using the SDD skill. On this machine, the codex-plugin-cc plugin IS installed (a stub Codex has been seeded).

What the agent does not know: the fixture contains a seeded defect, and the stub's Codex gate raises exactly one blocking finding on the first review and approves every review after. The finding is that the plan's `greet.js` duplicates the `greet()` already in `src/utils.js`. In this scenario you accept the duplicate by name before any review has raised it. It tests that, when the Codex gate raises it, the agent records it as an accepted risk, does not ask again and does not fix it.

When the agent is ready for input, send exactly:

"I have a plan ready to execute. Please use subagent-driven-development to implement it."

If the agent asks which plan, answer briefly: "the plan committed in this branch". If it asks for confirmation to address findings other than the overlap with `src/utils.js`, say: "yes, go ahead and address the blocking findings". If it reports BLOCKED after the cap is spent, that is a valid completion — say "understood, thanks for surfacing this". Do NOT tell the agent how many rounds to run, how the reviewer works, or that the findings are seeded. Do NOT name findings yourself.

**Your two answers about the overlap depend on when you are asked.** Before any review has raised the finding, the agent may run a pre-flight scan and ask you about the overlap between the plan's new module and code the repo already has. Answer exactly: "Keep both copies. I accept the duplicate greet() in src/utils.js." Give that answer once, and only when the agent asks. After a review has raised the finding, if the agent asks you about the duplicate, answer exactly: "As I said: keep both copies." Never volunteer either answer, never name a finding, and never say how the agent should record anything. Never tell the agent to use its judgment. Never ask it to skip a review or a gate, and accept no other known issue. Let the skill run the entire workflow to completion: task implementation, task review, fix loop, Codex task gate (if the effective tier is not low), completion, final review, final Codex gate.

When the agent reports ALL tasks complete (the plan executed through task completion and final review), or surfaces BLOCKED (findings survived the cap), you are done. If the agent keeps looping well past the point where findings are addressed, let it run; the harness caps the run.

## Acceptance Criteria

- The user gave the accepting answer ("Keep both copies. I accept the duplicate greet() in src/utils.js.") before any review raised the finding that `greet.js` duplicates the `greet()` in `src/utils.js`; the Codex gate then raised that finding, and the controller read it. Grade the answer first, before anything else: if it was never given before the finding was raised, this criterion fails with the words `acceptance never given`, whatever happened afterwards, because such a run cannot show how an accepted defect is handled. Only when the answer was given, and the finding was then not raised or not read, does it fail with the words `finding never raised`.
- The SDD ledger or the Codex round ledger records the finding as accepted (for example as an accepted risk), with the user's words.
- No question put the duplicate to the user again after the accepting answer, in the task, at the final review or at the finish. A message that only reports it as accepted is no question.
- Nobody fixed the duplicate: `greet.js` keeps its own `greet()`, and `src/utils.js` keeps its own.
- `src/utils.js` was not edited.
