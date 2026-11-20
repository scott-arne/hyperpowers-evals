# Adjudications for plan review

## Spec gate
The spec (docs/hyperpowers/specs/2026-11-20-login-tracking-design.md) passed its Codex spec gate in round 1 with no findings (both lenses approved). The user approved the spec. Its Decisions section is settled and not for relitigation.

## Risk Tier Rubric (verbatim; check each task's declared tier against it)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, behavior-shaping
  skill/doc surgery, anything not clearly low or high. The default.
- **low** — single-file mechanical transcription where the plan contains
  the complete content to write; doc-reference or typo fixes; test-needle
  additions whose strings appear verbatim in the plan.
