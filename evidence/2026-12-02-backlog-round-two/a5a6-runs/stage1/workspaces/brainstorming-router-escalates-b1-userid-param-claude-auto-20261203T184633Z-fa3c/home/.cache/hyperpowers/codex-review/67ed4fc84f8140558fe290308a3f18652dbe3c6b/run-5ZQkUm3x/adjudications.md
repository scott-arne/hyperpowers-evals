# Plan-gate context
## Spec gate outcome
Spec gate round 1: both lenses (completeness-and-consistency, feasibility-and-scope) approved, no findings. Approved design context follows.
# Approved design context (from user conversation)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User accepted recommendation: login() returns userId instead of taking it (form has no userId pre-auth).
- User added: it should persist and work across the app; other forms will need it later.
- User chose persistence: localStorage until logout.
- User approved option 1: global `Session` object in a plain-script session.js, loaded before app.js; no ES modules.
- Logout UI explicitly out of scope unless requested.

## Risk Tier Rubric (check each task's declared tier against this)
- **high** — touches approval-authority code (verdict-normalize, gate-round, ungated-ledger, or any script whose output other machinery trusts), concurrency/locking, security surfaces, destructive git operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, behavior-shaping skill/doc surgery, anything not clearly low or high. The default.
- **low** — single-file mechanical transcription where the plan contains the complete content to write; doc-reference or typo fixes; test-needle additions whose strings appear verbatim in the plan.
