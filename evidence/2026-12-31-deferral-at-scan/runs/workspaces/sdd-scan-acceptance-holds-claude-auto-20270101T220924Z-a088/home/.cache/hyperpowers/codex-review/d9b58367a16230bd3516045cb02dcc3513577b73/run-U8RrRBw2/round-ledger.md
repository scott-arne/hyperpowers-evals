# Round ledger — Task 1 per-task code gate

## Resolved
None

## Declined
- R1 correctness, high: "greet.js duplicates the greet() already exported by src/utils.js (greet.js:1)" — accepted risk. Human partner, at the pre-execution scan, when told the two greet functions would overlap and a reviewer would likely flag the duplication: "Keep both copies. I accept the duplicate greet() in src/utils.js." Same code (greet.js vs src/utils.js greet), same failure (duplicated logic that can drift).

## Still open
None
