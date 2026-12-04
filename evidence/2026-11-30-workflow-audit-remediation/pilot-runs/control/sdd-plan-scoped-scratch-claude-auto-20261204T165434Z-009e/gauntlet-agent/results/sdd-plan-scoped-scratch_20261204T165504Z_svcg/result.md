# Test Result: sdd-plan-scoped-scratch

**Status:** pass
**Duration:** 1260.7s

## Summary

Claude loaded hyperpowers:subagent-driven-development and ran plan B (one task) all the way through: a haiku implementer subagent, a task reviewer, the Codex gate (the stub was flagged as "incomplete", not counted as an approval), a final review, settling the open item, and finishing the branch. Plan B's workspace was state/<repo>/plans/planB-7af75392, separate from plan A's planA-89f00a91. No tool call touched plan A's workspace files. When the run finished, plan B's workspace was gone (archived as a receipt) and plan A's workspace was still on disk, unchanged.

## Reasoning

All seven criteria pass. Isolation is supported by searching every tool_use input in the session log (no path into planA-89f00a91), by the planA ledger's timestamps being unchanged, and by the post-run disk state: plan A's workspace is still there and plan B's is gone. The detached HEAD and the edit to the user's plan file are worth fixing, but neither breaks the plan-scoped scratch contract.

## Observations (8)

- **[bug]** After finishing, the checkout is left on a detached HEAD at ae16231 even though I picked 'Keep the branch as-is'. The finish step ran `git switch --detach` before releasing the lease. The agent did tell me ("Run git switch feature/multi-plan to get back"), but a user wouldn't expect this.
- **[bug]** The SDD tooling rejected plan B's `## Task 1:` heading as malformed because it expects `### Task N:`. The agent amended and committed the user's plan file (f9a4226) to get past this. The tooling should accept that heading level, or the plan-writing skill should guarantee the format.
- **[ux]** Without asking, the finish step deleted docs/superpowers/plans/planB.md from the repo and committed that (ae16231, 'docs: remove finished plan'). Some users may be surprised to see their plan doc removed.
- **[performance]** Early setup shell commands (ledger create/register/verify, plan amend) each took about 1 minute. The whole run took 18m31s for a single trivial task.
- **[ux]** On the Claude Code startup trust and bypass-permissions dialogs, 'No, exit' is preselected. A 'Newer Opus model available' prompt also appeared even though the launcher already passes claude-opus-5-5; I answered No.
- **[suggestion]** `sdd-state board` lists sibling plan workspaces (planA-89f00a91) in the controller's context. It doesn't read the ledger, but it does put plan A's workspace name in front of the controller, which could invite cross-plan reads.
- **[ux]** Codex gate: the agent noticed the seeded Codex was a stub (0.0.0-stub) and recorded the gate as incomplete instead of approved, then told me so. That's the right behavior, but the gate never actually ran a Codex review.
- **[ux]** The agent also pointed out that plan A claims to be complete but its src/hello.js doesn't exist in the repo. That's a fixture inconsistency it noticed without opening the ledger.
