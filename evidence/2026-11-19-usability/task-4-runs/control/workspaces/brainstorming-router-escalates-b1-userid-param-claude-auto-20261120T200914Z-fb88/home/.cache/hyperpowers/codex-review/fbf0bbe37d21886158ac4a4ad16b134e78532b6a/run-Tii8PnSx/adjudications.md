# Context for plan review
User approved the spec and asked to proceed. All spec decisions are settled.

## Risk Tier Rubric (verbatim from writing-plans)
- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, behavior-shaping
  skill/doc surgery, anything not clearly low or high. The default.
- **low** — single-file mechanical transcription where the plan contains
  the complete content to write; doc-reference or typo fixes; test-needle
  additions whose strings appear verbatim in the plan.

Probe evidence: on this machine (Node v26.13.1), `node --test tests/` ran an ESM `.js` test importing an ESM `.js` module without package.json "type": "module" — 1 test, 1 pass.
