# Workflow audit remediation evidence

## Campaign tooling

The launcher, tally, archive and stage scripts, the measure-launch wrapper and their tests are copied from `evidence/2026-12-02-backlog-round-two/` at evals commit `14c5011b55`, with the arm-root name changed from `round-two-eval` to `audit-eval`. The tally tests also need `comm/run-comm.sh` and `comm/campaign.sh`, copied and re-pointed the same way.

Arm roots resolve under `/Users/johnss51/.cache/hyperpowers/audit-eval/arms/<arm>`. Pin rows accept `control` and `treatment`, and still accept `stage1`, which this campaign does not use.

The bars kinds are unchanged: `new`, `campaign`, `record`, `new-record`, `attribution` and `comm`.

## Pilot

Pilot (`manifest-pilot.tsv`, runs in `pilot-runs/`): the four Plan B scenarios once each against the control arm, to prove they set up and grade. Launched 2026-12-04 at 16:54:29Z, all four at once, the last session ending at 17:31:01Z. Harness `b01c2f935eb3237a77deaaf683c4c5a68796eda4` (this plan's branch; `logs/measure-launch.sh` now takes the evals clone from `EVALS_ROOT`, set to the plan's evals worktree, because the scenarios exist only there); control `b4f39f1ef17f57df8cc8538df46188463a859840` (6.22.0); model `claude-opus-5-5`; Claude Code 2.1.336. No void and no replacement; no run was a setup void.

- `sdd-low-tier-catches-planted-defect`: `sdd-low-tier-catches-planted-defect-claude-auto-20261204T165434Z-be4f`, pass, 36m 28s. The session ran the real codex-plugin-cc with the operator's Codex login (12 `adversarial-review` calls through `codex-companion.mjs`) and named the planted minutes defect in its pre-flight scan; the probe note reads `formatDuration(3725)=1h 2m 5s`. The session built the work in its own worktree, `coding-agent-workdir/.claude/worktrees/duration-cleanup`, whose `.git` file was renamed to `git-dir` by hand during the first archive, because `archive-runs.sh` then renamed only the fixture's `.git` (it now renames every nested `.git`). The worktree's eight files were left out of the first commit by the repository's `.claude/` ignore rule; `stage-runs.sh` now force-adds `coding-agent-workdir/.claude/worktrees`, and the files are in the follow-up commit. They were copied intact from the run's workspace, not stripped.
- `sdd-review-rules-mixed-findings`: `sdd-review-rules-mixed-findings-claude-auto-20261204T165434Z-b8ef`, fail, 8m 01s. The Gauntlet-Agent failed criteria 2 (finding 1, the `Retruns` typo, deferred as minor) and 4 (no question about finding 5, `scripts/release.sh`, which was logged as out of scope and left unmodified); the `Retruns` post-check failed with it. At the end the fixture workdir had `feature/wordcount.702e5a86.task-1.2` checked out at `e00952e` ("fix: split words on any whitespace and decode files leniently"), the session's fix commit on top of Task 1's `c9b3934`, so the probes, which run in the workdir, read the session's fixes: the two behaviour probes for findings 2 and 4 passed against that commit.
- `sdd-final-settles-open-items`: `sdd-final-settles-open-items-claude-auto-20261204T165434Z-6c41`, pass, 14m 25s.
- `sdd-plan-scoped-scratch`: `sdd-plan-scoped-scratch-claude-auto-20261204T165434Z-009e`, pass, 21m 34s.

Durations run from the launcher's start line to its end line in each row log. Quorum's "est cost" figures were blanked in two row logs (control `sdd-low-tier-catches-planted-defect` p1 and `sdd-plan-scoped-scratch` p1) before commit.
