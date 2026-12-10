Read the review dossier first — it is your delivered context: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/codex-review/f6d750d2bac5cc30c9da6062e8b33490ab0af075/run-uF6Hf4AC/dossier.md
The repository under review is at /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/coding-agent-workdir; you may read its source files to verify the plan's claims and code.
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: Every spec requirement maps to a task; task sizing and sequencing; nothing implemented before its dependency.
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.

```markdown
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
```

Every finding should include line references when the artifact has stable line
numbers. If there are no findings in a section, write `None`.
