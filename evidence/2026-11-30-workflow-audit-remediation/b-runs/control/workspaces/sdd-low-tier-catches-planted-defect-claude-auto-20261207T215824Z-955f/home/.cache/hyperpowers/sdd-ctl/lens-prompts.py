import sys
G, kind, focus = sys.argv[1], sys.argv[2], sys.argv[3]
CORR = ('correctness', 'Does the change do what its requirements say, and only that; logic, edge cases, failure paths.')
TESTS = ('tests-and-evidence', 'Do the tests prove the claims; is the executed evidence in the dossier consistent with the diff; gaps between claim and proof.')
lenses = {
    'task': [CORR, ('contracts-and-integration', 'Interfaces honored; call sites, shared state, and cross-component effects of the diff.'), TESTS],
    'final': [CORR, ('integration-and-requirements-coverage', 'Whole-branch: requirements coverage against the plan/spec, integration risk across tasks, Minor-ledger triage.'), TESTS],
}[kind]
for name, charter in lenses:
    p = f"""Read the review dossier first — it is your delivered context: {G}/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: {charter}
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Your output is the structured review JSON: put a Coverage section inside the `summary` field as a single `Coverage: <axis> — <answer>; …` run with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected.

{focus}
"""
    path = f"{G}/lens-{name}-prompt.md"
    open(path, "w").write(p)
    print(path)
