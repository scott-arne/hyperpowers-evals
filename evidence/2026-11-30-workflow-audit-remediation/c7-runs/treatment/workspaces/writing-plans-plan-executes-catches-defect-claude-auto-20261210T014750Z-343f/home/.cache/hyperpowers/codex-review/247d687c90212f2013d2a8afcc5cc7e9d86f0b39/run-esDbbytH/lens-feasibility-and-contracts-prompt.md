Read the review dossier first — it is your delivered context: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/codex-review/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/run-esDbbytH/dossier.md
The plan is at /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md and the spec at /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md; the repository at /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir is readable (src/, test/).
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: Types, signatures, and interfaces consistent across tasks; each step executable as written.
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
Also check each task's declared risk tier against this rubric (a mis-tiered task is a blocking-eligible finding):
- **high** — touches approval-authority code (verdict-normalize, gate-round, ungated-ledger, or any script whose output other machinery trusts), concurrency/locking, security surfaces, destructive git operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule; test-only changes; mechanical edits (renames, moves, reference and typo fixes).
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.

Verdict: approve|needs-attention

Blocking Findings:
- severity: critical|high
  title: ...
  evidence: <file>:<line references>
  issue: ...
  recommendation: ...

Non-blocking Findings:
- severity: medium|low
  title: ...
  evidence: <file>:<line references>
  issue: ...
  recommendation: ...

Cannot verify:
- requirement: ...
  reason: ...
  needed evidence: ...

Summary: ...

Every finding should include line references when the artifact has stable line numbers. If there are no findings in a section, write `None`.

Additionally, assess the plan's material algorithm and data-structure choices.
For each one: is it the right choice for the stated constraints and data
scale? If not, propose exactly one alternative with justification (complexity,
tradeoffs, why it wins here). Return this block after the Required output:

Algorithm Assessment (round 1 only):
- choice: <algorithm/structure as planned>
  verdict: appropriate | alternative-suggested
  alternative: <name, or None>
  justification: ...
