Read the review dossier first — it is your delivered context: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/codex-review/f9888927f2604ac520fe20694c3270701e80ad3d/run-2hvK83hX/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: Types, signatures, and interfaces consistent across tasks; each step executable as written. In particular, check that each test assertion in the plan would actually hold against the code the plan describes and the existing src/ui components.
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.
The repository under review is at /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir; you may read its source files to check the plan's citations and assertions. Also check each task's declared risk tier against the Risk Tier Rubric in the adjudications section; a mis-tiered task is blocking-eligible.

### Required document-review output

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
