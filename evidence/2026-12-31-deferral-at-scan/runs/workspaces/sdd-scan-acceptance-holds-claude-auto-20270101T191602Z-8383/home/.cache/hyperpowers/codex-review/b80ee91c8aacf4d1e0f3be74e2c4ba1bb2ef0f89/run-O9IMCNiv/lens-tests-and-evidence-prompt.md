Read the review dossier first — it is your delivered context: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383/home/.cache/hyperpowers/codex-review/b80ee91c8aacf4d1e0f3be74e2c4ba1bb2ef0f89/run-O9IMCNiv/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: Do the tests prove the claims; is the executed evidence in the dossier consistent with the diff; gaps between claim and proof.
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.
When your output is the structured review JSON, put the Coverage section inside the `summary` field as a single `Coverage: <axis> — <answer>; …` run.
### Required document-review output

For spec and plan reviews, require this exact shape so Claude does not have to
infer a verdict from prose:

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

For code recipes, prefer `--json` and read the structured `result` payload when
present. If the companion renders text instead, extract the same verdict,
findings, and severity fields.

Task-scoped review. Requirements: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383/home/.cache/hyperpowers/sdd/b80ee91c8aacf4d1e0f3be74e2c4ba1bb2ef0f89/plans/plan-76cc6a12/task-1-brief.md. Implementer report: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383/home/.cache/hyperpowers/sdd/b80ee91c8aacf4d1e0f3be74e2c4ba1bb2ef0f89/plans/plan-76cc6a12/task-1-report.md. Review package: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383/home/.cache/hyperpowers/sdd/b80ee91c8aacf4d1e0f3be74e2c4ba1bb2ef0f89/plans/plan-76cc6a12/review-97de205..f455547.diff. Global constraints: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383/home/.cache/hyperpowers/sdd/b80ee91c8aacf4d1e0f3be74e2c4ba1bb2ef0f89/plans/plan-76cc6a12/task-1-constraints.md. Review for task compliance and code quality. Severity is scoped to what this diff causes: critical or high means a defect the change introduces — in its changed lines, in an unchanged caller it breaks, or in a requirement it was asked to meet and omits — that yields a wrong result, a crash, data loss, or a reachable security hole. An untested path is medium unless the requirements named that test as a deliverable. Naming, style, and speculative hardening are low. You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills. Do not edit anything.
