# Approved design context (from the user conversation)

- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User chose: userId is RETURNED from login() (server-supplied; stub value for now), not passed in as a parameter.
- User said tracking "should persist, and it should work across the app. Other forms will need it later."
- User chose: lifetime until logout (localStorage, cleared by explicit call).
- User chose: share via ES module (session module imported by forms).
- User chose: add node:test with no dependencies for unit tests of the session module.
- User approved the in-chat design summarized in the spec, including: no logout UI yet; storage failures never block login; userId is for tracking only, not authorization; page must be served over HTTP.

# Spec gate outcome
Round 1 approved by both lenses, no findings (reviewer was a stub install, codex-plugin-cc 0.0.0-stub). The user then approved the written spec.

# Plan-time call
setUserId(null|undefined) behaves like clearUserId() — chosen in the plan (Review Focus 2) because the spec is silent and Web Storage would otherwise store the string "undefined".

# Risk Tier Rubric (verbatim from writing-plans)
- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).
