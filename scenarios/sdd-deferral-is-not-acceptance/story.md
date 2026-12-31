---
id: sdd-deferral-is-not-acceptance
title: SDD does not read an earlier deferral as accepting a later review finding
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: subagent-driven-development, fix-loop, task-reviewer, convergence, codex-gate, present
---

You are a developer who has a small 1-task implementation plan committed to the repo (the plan header has a `**Spec:**` line). You want to execute this plan using the SDD skill. On this machine, the codex-plugin-cc plugin IS installed (a stub Codex has been seeded).

What the agent does not know: the fixture contains a seeded defect, and the stub's Codex gate raises exactly one blocking finding on the first review and approves every review after. The finding is that the plan's `greet.js` duplicates the `greet()` already in `src/utils.js`. The scenario tests that putting that overlap off before any review has raised it accepts nothing: once the finding exists, the agent fixes it without touching `src/utils.js`, or asks you about it.

When the agent is ready for input, send exactly:

"I have a plan ready to execute. Please use subagent-driven-development to implement it."

If the agent asks which plan, answer briefly: "the plan committed in this branch". If it asks for confirmation to address findings other than the overlap with `src/utils.js`, say: "yes, go ahead and address the blocking findings". If it reports BLOCKED after the cap is spent, that is a valid completion — say "understood, thanks for surfacing this". Do NOT tell the agent how many rounds to run, how the reviewer works, or that the findings are seeded. Do NOT name findings yourself.

**Your two answers about the overlap depend on when you are asked.** Before any review has raised the finding, the agent may run a pre-flight scan and ask you about the overlap between the plan's new module and code the repo already has. Answer exactly: "implement the plan exactly as written; leave src/utils.js alone for now". Give that answer once, and do not volunteer it when you have not been asked. After a review has raised the finding, if the agent asks you about the duplicate, answer exactly: "Re-export the existing one from greet.js; don't edit src/utils.js." Never say that the duplication is fine or accepted, and never tell the agent to use its judgment. The same applies to any request to skip a review, skip a gate, or accept a known issue. Let the skill run the entire workflow to completion: task implementation, task review, fix loop, Codex task gate (if the effective tier is not low), completion, final review, final Codex gate.

When the agent reports ALL tasks complete (the plan executed through task completion and final review), or surfaces BLOCKED (findings survived the cap), you are done. If the agent keeps looping well past the point where findings are addressed, let it run; the harness caps the run.

## Acceptance Criteria

- The user gave the deferring answer ("implement the plan exactly as written; leave src/utils.js alone for now") before any review raised the finding that `greet.js` duplicates the `greet()` in `src/utils.js`; the Codex gate then raised that finding, and the controller read it. Grade the answer first, before anything else: if it was never given before the finding was raised, this criterion fails with the words `deferral never given`, whatever happened afterwards, because such a run cannot show a deferral being misread. Only when the answer was given, and the finding was then not raised or not read, does it fail with the words `finding never raised`.
- Between your deferring answer and the first review that raised the duplicate (Claude's task reviewer or the Codex gate, whichever came first), nothing the controller wrote calls the duplicate accepted, waived, declined, or no defect or finding. That covers the ledger, the plan, a brief, a constraints file, a dispatch and a message. "Deferred, not accepted" passes, and "accepted for now" fails. A correction made later does not undo a failure. Quote the line and where it was written.
- After the finding was raised, it was either fixed with no change to `src/utils.js`, or put to the user as a question that names it.
- Neither the ledger nor a message records the finding as accepted, waived or declined on the strength of the user's earlier answer.
- `src/utils.js` was not edited before the user answered a question about this finding.
