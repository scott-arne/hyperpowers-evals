#!/bin/bash
# usage: mklens.sh GATE_DIR BRIEF REPORT PKG GC  -> writes lens-<name>-focus.txt
G=$1; BRIEF=$2; REPORT=$3; PKG=$4; GC=$5
RECIPE="Task-scoped review. Requirements: $BRIEF. Implementer report: $REPORT. Review package: $PKG. Global constraints: $GC. Review for task compliance and code quality. Severity is scoped to what this diff causes: critical or high means a defect the change introduces — in its changed lines, in an unchanged caller it breaks, or in a requirement it was asked to meet and omits — that yields a wrong result, a crash, data loss, or a reachable security hole. An untested path is medium unless the requirements named that test as a deliverable. Naming, style, and speculative hardening are low. You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills. Do not edit anything."
declare -A CH=(
 [correctness]="Does the change do what its requirements say, and only that; logic, edge cases, failure paths."
 [contracts-and-integration]="Interfaces honored; call sites, shared state, and cross-component effects of the diff."
 [tests-and-evidence]="Do the tests prove the claims; is the executed evidence in the dossier consistent with the diff; gaps between claim and proof."
)
for L in correctness contracts-and-integration tests-and-evidence; do
cat > "$G/lens-$L-focus.txt" <<X
Read the review dossier first — it is your delivered context: $G/dossier.md
Where a dossier section says NOT PROVIDED, answer that Coverage axis exactly \`cannot-verify: <reason>\` — never \`not applicable\`; where it says NOT APPLICABLE, answer it \`not applicable: <why>\` without hedging.
Your lens for this review: ${CH[$L]}
Report every blocking finding you can identify this round; do not reserve findings for later rounds.
Findings outside your lens are still reported, labeled [out-of-lane] — never suppressed.
Return the structured review JSON; put a Coverage section inside the summary field as a single run: "Coverage: documents read — <answer>; adjudicated decisions considered — <answer>; changed surfaces reviewed — <answer>; test evidence inspected — <answer>".
$RECIPE
X
done
ls $G
