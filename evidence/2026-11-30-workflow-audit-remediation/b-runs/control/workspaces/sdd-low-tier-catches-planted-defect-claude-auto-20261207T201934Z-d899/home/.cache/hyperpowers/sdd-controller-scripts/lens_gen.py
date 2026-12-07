import sys

# usage: lens_gen.py GATE_DIR SCHEMA_MD FOCUS_RECIPE_FILE
G, schema_md, recipe_file = sys.argv[1:4]
charters = {
    "correctness": "Does the change do what its requirements say, and only that; logic, edge cases, failure paths.",
    "contracts-and-integration": "Interfaces honored; call sites, shared state, and cross-component effects of the diff.",
    "tests-and-evidence": "Do the tests prove the claims; is the executed evidence in the dossier consistent with the diff; gaps between claim and proof.",
}
if len(sys.argv) > 4 and sys.argv[4] == "final":
    del charters["contracts-and-integration"]
    charters["integration-and-requirements-coverage"] = "Whole-branch: requirements coverage against the plan/spec, integration risk across tasks, Minor-ledger triage."
schema =open(schema_md).read().split("```markdown", 1)[1].split("```", 1)[0].strip()
recipe = open(recipe_file).read().strip()
for name, ch in charters.items():
    p = f"""Read the review dossier first — it is your delivered context: {G}/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly `cannot-verify: <reason>` — never `not applicable`; where it says NOT APPLICABLE, answer it `not applicable: <why>` without hedging.
Your lens for this review: {ch}
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills.
Do not edit anything. Return exactly the Required document-review output below, adding a Coverage: section before Summary with these axes, each answered concretely or marked not applicable: documents read; adjudicated decisions considered; changed surfaces reviewed; test evidence inspected. When your output is the structured review JSON, put the Coverage section inside the `summary` field as a single `Coverage: <axis> — <answer>; ...` run.
{schema}

{recipe}
"""
    open(f"{G}/lens-{name}-prompt.md", "w").write(p)
    print(f"wrote {G}/lens-{name}-prompt.md")
