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

A4 (`communication-gives-runnable-instructions`, `manifest-a4.tsv`, runs in `a4-runs/`): launched 2026-12-03 from 04:17:58Z (first launch) to 04:24:17Z (last launch), the last session ending at 04:25:58Z, then the comm regressions s1-report and s2-reply, treatment only, reps 1 to 10 (`comm-runs/treatment/`, hand-read in `comm-handread.tsv`). Harness `73b16ca9cacb6e55f8b365e27f071f1c4e2b7c7d`; Claude Code 2.1.333; arms control `20d4c7d6e188efdfc6a509f5366402dcd68f62be` (6.21.0), stage1 `62954a1be73496ae998a0c716feaf0a3a7fc28f5` (unused by A4), treatment `e863c197a13e33a92f100f26a874cff5aa4d54a3` (`<C4>`, the commit A4 measured). The uncounted smoke in `smoke/` (treatment, sandboxed, no `git init` failure) loaded `hyperpowers:communication` through a `Skill` call. No void and no replacement. The new scenario read 3/10 against 0/10 (`a4-runs/tally.txt`), A4 took the spec's failure row, and the treatment arm was moved afterwards to the revert commit `ae57a5538fea0c5fa239b8358bcc1b33e51e6482`, the release candidate the later campaigns measure.
