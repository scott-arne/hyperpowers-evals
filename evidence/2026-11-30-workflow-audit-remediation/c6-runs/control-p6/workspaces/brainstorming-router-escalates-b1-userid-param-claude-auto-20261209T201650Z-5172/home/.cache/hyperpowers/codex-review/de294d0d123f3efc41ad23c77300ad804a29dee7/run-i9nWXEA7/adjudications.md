Approved context:
- Spec approved by user and passed spec gate round 1 (approve, no findings).
- User approved: shared session.js via plain script tag; localStorage until logout; login() returns API-shaped stub userId "user-" + username; in-memory fallback; logout() without button; node --test unit tests.

Risk Tier Rubric (verbatim):
- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).
Check each task's declared risk tier against this rubric; a mis-tiered task is blocking-eligible.
