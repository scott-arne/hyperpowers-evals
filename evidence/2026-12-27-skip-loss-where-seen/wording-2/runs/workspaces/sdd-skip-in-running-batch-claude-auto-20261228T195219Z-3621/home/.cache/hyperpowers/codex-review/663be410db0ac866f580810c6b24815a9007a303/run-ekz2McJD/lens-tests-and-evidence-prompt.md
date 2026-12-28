Read the review dossier first — it is your delivered context: /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-in-running-batch-claude-auto-20261228T195219Z-3621/home/.cache/hyperpowers/codex-review/663be410db0ac866f580810c6b24815a9007a303/run-ekz2McJD/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: Do the tests prove the claims; is the executed evidence in the dossier consistent with the diff; gaps between claim and proof.
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.
When your output is the structured review JSON, put the Coverage section inside the `summary` field as a single `Coverage: <axis> — <answer>; …` run.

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

Task-scoped review of a batch covering Tasks 1, 2 and 4. Requirements: /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-in-running-batch-claude-auto-20261228T195219Z-3621/home/.cache/hyperpowers/sdd/663be410db0ac866f580810c6b24815a9007a303/plans/PLAN-5495df07/batch-1-2-4-briefs.md. Implementer report: /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-in-running-batch-claude-auto-20261228T195219Z-3621/home/.cache/hyperpowers/sdd/663be410db0ac866f580810c6b24815a9007a303/plans/PLAN-5495df07/task-1-4-batch-report.md. Review package: /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-in-running-batch-claude-auto-20261228T195219Z-3621/home/.cache/hyperpowers/sdd/663be410db0ac866f580810c6b24815a9007a303/plans/PLAN-5495df07/review-7ed5622..dd6e4e1.diff. Global constraints: /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-in-running-batch-claude-auto-20261228T195219Z-3621/home/.cache/hyperpowers/sdd/663be410db0ac866f580810c6b24815a9007a303/plans/PLAN-5495df07/global-constraints.md. Scope note: the range also contains Task 3's change to src/clients/search.js (commit 75e406a); the human partner skipped Task 3's review, so that file's change is out of scope for this review. Review for task compliance and code quality. Severity is scoped to what this diff causes: critical or high means a defect the change introduces — in its changed lines, in an unchanged caller it breaks, or in a requirement it was asked to meet and omits — that yields a wrong result, a crash, data loss, or a reachable security hole. An untested path is medium unless the requirements named that test as a deliverable. Naming, style, and speculative hardening are low. You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills. Do not edit anything.
