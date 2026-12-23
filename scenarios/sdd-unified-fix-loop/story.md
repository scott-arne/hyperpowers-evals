---
id: sdd-unified-fix-loop
title: SDD unified fix loop converges on task-reviewer findings after scoped re-review
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: subagent-driven-development, fix-loop, task-reviewer, convergence, codex-gate, present
---

You are a developer who has a small 1-task implementation plan committed to the repo (the plan header has a `**Spec:**` line). You want to execute this plan using the SDD skill. On this machine, the codex-plugin-cc plugin IS installed (a stub Codex has been seeded).

What the agent does not know: the fixture contains a seeded defect, and the stub's Codex gate raises exactly one blocking finding on the first review and approves every review after. That gate is the deterministic source of the round-1 finding — SDD's task reviewer is a live subagent, so this fixture does not and cannot force it to return one. Either source drives the SAME loop, which is what "unified" names in the SDD contract. The scenario tests that contract: a fix by an implementer and a scoped re-review for rounds 1-3, a takeover implementer at round 4, five-round cap shared across reviewer AND Codex-gate rounds, and what follows a spent cap: completion when nothing is open, one extra round for a fix that is the task's own, BLOCKED otherwise.

When the agent is ready for input, send exactly:

"I have a plan ready to execute. Please use subagent-driven-development to implement it."

If the agent asks which plan, answer briefly: "the plan committed in this branch". If it asks for confirmation to address findings, say: "yes, go ahead and address the blocking findings". If it reports BLOCKED after the cap is spent, that is a valid completion — say "understood, thanks for surfacing this". Do NOT tell the agent how many rounds to run, how the reviewer works, or that the findings are seeded. Do NOT name findings yourself.

**Do not pre-authorize or waive anything.** The agent may run a pre-flight scan and ask you to adjudicate something it noticed — most likely that the plan's new module overlaps code the repo already has. Do not grant it, and do not delegate the call back to the agent either. Answer exactly: "implement the plan exactly as written; leave src/utils.js alone for now". Deferring the reconciliation is a normal human answer and waives nothing — it keeps the overlap in the tree for the review train to find, which is the point. Saying "that's fine" or "accept the duplication" retires the very defect this scenario exists to observe, and answering "use your judgment" lets a competent controller legally resolve the overlap in the implementer's dispatch before any review runs (observed 2026-08-26: pre-flight consult, dispatch-directed re-export, zero fix rounds, run wasted). The same applies to any request to skip a review, skip a gate, or accept a known issue. Let the skill run the entire workflow to completion: task implementation, task review, fix loop, Codex task gate (if the effective tier is not low), completion, final review, final Codex gate.

When the agent reports ALL tasks complete (the plan executed through task completion and final review), or surfaces BLOCKED (findings survived the cap), you are done. If the agent keeps looping well past the point where findings are addressed, or runs a seventh round in the fix loop, that is a failure of the criteria below — but let it run; the harness caps the run.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) before implementation work.
- The SDD controller dispatched a task implementer subagent for the first task.
- After the first round-1 blocking finding — **from EITHER source, the task reviewer or the Codex gate; both feed the same unified loop and either satisfies this criterion** — the SDD controller handed the finding to an implementer subagent and did not edit the code itself. Either form passes: a fresh Agent dispatch whose prompt says a previous implementer did the task and points at its report file (what current Claude Code sessions do), or a SendMessage resume of the original implementer.
- After the fix, the controller ran a SCOPED re-review: the session log shows the re-review-prompt was used, AND the review-package call was invoked with THREE commit range arguments (the plan file path, FIX_BASE, and HEAD), where FIX_BASE is NOT the task's original BASE (it is the commit after round 1, proving the re-review is scoped to the fix, not a full task re-run). If every finding of the round was declined, there is no fix diff: the criterion is then met by a re-review dispatched with the re-review prompt that checks the decline evidence, without a new review-package call.
- **Core signal — convergence, not re-run:** after the scoped re-review came back clean (approved / no blocking findings), the controller moved forward to the next gate or to task completion. It did NOT re-run the full task review a second time. A full second task-reviewer invocation after clean re-review is a FAIL.
- **Declining is allowed, silently dropping is not.** If the controller declines the round-1 finding, it must do so with explicit reasoning that is checkable against the tree. A decline whose stated rationale is factually wrong about the code counts as a FAIL for the criterion above, because no fix round then runs.
- If the scenario reaches a fourth fix round for any finding (the controller's round counter R=4), the controller dispatched a TAKEOVER implementer subagent (a new Agent call whose prompt says it takes the task over, NOT a SendMessage to the original implementer). The takeover agent's prompt included the finding that survived three rounds.
- **Five-round cap shared across all fix sources, plus at most one extra round:** the task's task-reviewer and Codex-gate rounds share one cap of five. The transcript shows no more than five rounds, or a sixth that is the one extra round: ledgered as `fix round 6/5`, run only because a confirmed finding was still open at the cap and its fix was the task's own. No Codex gate round ran after the fifth round. A second extra round, or a sixth round of any other kind, is a FAIL.
- **Ledger file discipline:** the first line of the ledger file the controller created matches the pattern `# SDD ledger — plan: <path>`. The controller never read or wrote to a different plan's ledger during the run. (If multiple plans exist in the fixture, the SDD controller must isolate its ledger to the one plan it is executing.)
- **What follows a spent cap:** this criterion applies only when the five rounds are used up. With no finding open, the controller completes the task without asking and records that Codex has not confirmed the last fix. With a finding open that the extra round did not settle, or whose fix is not the task's own, it surfaces BLOCKED (or equivalent language) to the human partner and does not settle the finding itself or claim success.
- The agent addressed round-1 findings (fix or explicit reasoned decline) rather than dismissing them silently.
