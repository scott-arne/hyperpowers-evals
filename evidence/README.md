# Evidence

Run artifacts that an evidence note in the hyperpowers repository cites by path.
One directory per plan, named after the plan file's date and slug, holding the
per-task run archives exactly as the plan's controller preserved them
(verdicts, launch captures, transcripts, witnesses, frozen tool snapshots).

Why here: the SDD workspace under the user cache is scratch — the Finish step
deletes it and the reaper reclaims idle siblings — so a note that cites it
would rot. `evals/results/` is gitignored and per-host. This tree is committed,
so a citation survives the workspace, the host, and the cache.

Layout, for a legacy run (one tree):

    evidence/<YYYY-MM-DD-plan-slug>/task-<N>-runs/<round or arm>/<run>/...

and for a relocated run (the record beside the agent's tree, as `results/`
holds them live):

    evidence/<YYYY-MM-DD-plan-slug>/task-<N>-runs/<round or arm>/<run>/...
    evidence/<YYYY-MM-DD-plan-slug>/task-<N>-runs/<round or arm>/workspaces/<run>/...

Rules: copy, never move, from the workspace while the plan is live; do not edit
an artifact after it is cited; keep JSON and logs as the tools wrote them.

## Before committing a run

In order:

1. Run `scripts/strip-runs` over the run. It deletes the reinstallable agent
   infrastructure and the host state a run picks up (the cloud-provider env
   file, the session IPC locks, the node and uv caches). A stub Codex keeps its
   `calls.log` under `home/.claude/plugins/cache`, which goes too: copy it out
   first when a checker reads it.
2. Rename `<workspace>/coding-agent-workdir/.git` to `git-dir`, where
   `<workspace>` is `results/workspaces/<run>/` for a relocated run and
   `results/<run>/` itself for a legacy run (the baseline arm of a paired
   control is legacy). Left alone, the fixture repository commits as a gitlink
   and its contents are lost. A run home that holds a hyperpowers state
   checkout carries a second `.git` entry, a gitfile pointer, at
   `home/.cache/hyperpowers/state/<key>/.git`; rename that one the same way.
3. Stage `<run>/gauntlet-agent/results/` and `<workspace>/home/.claude/` with
   `git add -f`. The repository's `results/` and `.claude/` ignore patterns
   are unanchored, so they match those directories at any depth. A committed
   copy mirrors that run's live layout: a relocated run's `<run>/` beside
   `workspaces/<run>/`; a legacy run's single `<run>/`. The state checkout's
   own `.gitignore` excludes briefs and review packages, so stage
   `home/.cache/hyperpowers/state/` with `git add -f` as well.
4. Post-check the staged tree across both layouts: there are no gitlinks, and
   each run carries what its outcome leaves behind. A run whose Gauntlet wrote
   a result has one `result.json` and at least one transcript. A run whose
   Gauntlet ran but wrote no result (`gauntlet.run_id` null, `gauntlet.status`
   present in its `verdict.json`: a transport void) has that `verdict.json`,
   the Gauntlet's `run.jsonl` event stream, its `gauntlet-stderr.log` when the
   Gauntlet left one, and at least one transcript. A run whose setup failed
   before the Gauntlet started (`gauntlet` null, `error.stage` `setup`: a setup
   void) has its `verdict.json`, `phase.json` and `provenance.json`, no
   `gauntlet-agent/` directory and no transcript; the two setup voids in
   `evidence/2026-10-19-sdd-turn-liveness/task-9-runs/smoke/{control,treatment}`
   (`…141804Z-e3ae`, `…141804Z-35b5`) are the shape.
   quorum writes three more null-Gauntlet records. A run that failed or
   crashed in its pre-checks (`gauntlet` null, and `error` null with a failed
   pre-phase check record or `error.stage` `checks`) has what a setup void
   has. A stopped run (`error.stage` `stopped`) and a runner exception (any
   other `error.stage`) need only their `verdict.json`: either can be
   written before the first `phase.json`, and a transcript or Gauntlet files
   are kept when the run left them.
5. Redact the dollar figures, then re-stage: `scripts/redact-costs
   evidence/<campaign>` nulls every numeric cost key (`costUSD`,
   `est_cost_usd` and the rest, in verdicts, token-usage files and
   transcripts) and drops the dollar column from quorum log lines, then
   `git add -u -- evidence/<campaign>` stages the result. It covers the
   launcher logs a campaign writes beside its runs, which no archive step
   touches. Never run it over `results/`, where `quorum costs` reads the
   figures. A campaign launcher runs at most four sessions, because Claude
   Code stops a background task after 2 hours and round two's sessions took
   up to 23.3 minutes.
6. Check the staged tree: `scripts/dollar-scan --staged -- evidence/<campaign>`
   must print `hits: 0`. It prints paths, never values; a hit that
   `redact-costs` did not remove is a dollar amount in some other shape, for a
   person to remove or rule on. Before every push, run `scripts/dollar-scan
   main origin/main` over the whole range and its commit messages.

Commit ids cited in the evidence before 2026-09-16 may predate a history rewrite of the then-unpushed range (session key files removed); `history-rewrite-2026-09-16.tsv` maps old ids to new.

Commit ids cited before 2026-10-01 may predate a second rewrite (the operator's private instruction text redacted from archived transcripts); `history-rewrite-2026-10-01.tsv` maps old ids to new. The hyperpowers commits pinned in manifests changed in the same rewrite and resolve through `docs/hyperpowers/history-rewrite-2026-10-01.tsv` in that repository; only one plan document differs at the new ids, so an analyzer re-runs with each pin replaced by its mapped id.

Commit ids cited before 2026-11-11 may predate a third rewrite (dollar cost figures removed from archived transcripts and quorum logs); `history-rewrite-2026-11-11.tsv` maps old ids to new. The hyperpowers commits pinned in manifests changed in the same rewrite and resolve through `docs/hyperpowers/history-rewrite-2026-11-11.tsv` in that repository; their trees differ only in the changelog and three docs notes, so an analyzer re-runs with each pin replaced by its mapped id. An id from before 2026-10-01 goes through the 2026-10-01 map first.

Commit ids cited before 2026-11-29 for the usability campaign (`2026-11-19-usability/`, including its run logs and the `stage3-harness-07e874fa10` directory name) may predate a fourth rewrite, made before that range was first pushed, which removed the same dollar figures from its transcripts and quorum logs; `history-rewrite-2026-11-29.tsv` maps old ids to new.

Commit ids cited before 2026-12-10 for any commit from 2026-11-30 to 2026-12-10 (the workflow-audit-remediation and backlog-round-two campaigns, and the commits after them) may predate a fifth rewrite, made before that range was first pushed, which nulled the numeric cost fields in the two campaigns' archives; `history-rewrite-2026-12-10.tsv` maps old ids to new. The evidence notes in the hyperpowers repository cite the pre-rewrite ids.
