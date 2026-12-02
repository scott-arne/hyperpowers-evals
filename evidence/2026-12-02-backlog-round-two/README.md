# Backlog round two campaigns (2026-12-02)

Runs for `docs/hyperpowers/specs/2026-12-02-backlog-round-two-design.md`
(A4, A5, A6) and its plans in hyperpowers. The tooling is copied from
`../2026-11-19-usability/` with three changes: a third arm, `stage1` (the
usability Stage 1 treatment head `62954a1b`, for the b1 attribution alone);
the Claude Code version read from the manifest's `cc` row; and a tally that
reads this spec's bars (`new-record`, `attribution` and per-scenario `comm`
records, and a 20-session measure short of its bar read as a fail). Arms are
rooted at `~/.cache/hyperpowers/round-two-eval/arms/<arm>`: `control` is
released 6.21.0, `treatment` the release candidate. The campaign tasks of the
hyperpowers plan add the manifests, logs, runs and tallies here, and record
each campaign's pins below.
