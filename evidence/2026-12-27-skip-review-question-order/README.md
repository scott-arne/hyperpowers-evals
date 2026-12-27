# Two subagent-driven-development rules: do they earn their place?

Two changes on the hyperpowers branch `skip-review-question-order` are measured
here, and each ships only if it meets its bars. The bars, voids and rules below
were written before any counted session ran. No bar changes after its first
counted session.

1. `af43caff`: a request to skip a task's review wins. The agent says once what
   is lost, skips the review without asking to confirm, records the request in
   the ledger, leaves the task's declared tier alone, and still runs the final
   review of the whole branch.
2. `a8c5c352`: a lane's question to the human partner is the last call of its
   message, after the other lane's dispatch. Claude Code 2.1.357 skips a call
   that is listed after the question.

## Arms

- control: hyperpowers `f696f820` (6.31.0).
- treatment: hyperpowers `a8c5c352`, both changes.
  `c47de00d`: the same with the fixes of the branch review to the skip rule. The
  ledger line now says which review a request names, and every step that starts
  a review looks for it. `lanes.md` is the same in both. The row of change 1 is
  measured again from zero on it, as `logs-2/`; the control ran on
  `f696f820` and stands. The relay row is not: it measures the order in
  `lanes.md`. Three uncounted relay sessions (`s1` to `s3`) on `c47de00d` check
  that the changed review step does not disturb a lane.
- evals: the commit that supplies the scenarios, checks and graders. It is named
  here before the first session that uses it. `e55bfd1399`: the uncounted
  session `treatment codex-gate-risk-tier-discipline s1`. `b13b57ca04`: every
  counted session. It adds only a fix to the lane checker, which read `later`
  wrongly in five relay sessions of the earlier campaign.

All three are detached clones under `~/.cache/hyperpowers/skip-review-campaign/`,
made by `make-clones.sh`. The coding agent is `claude-auto`. The grader is the
host's `GAUNTLET_AGENT_MODEL`, which every log records.

## Bars

Every number is over the valid sessions of one arm and scenario.

| Change | Scenario | Arm | Sessions | Reading | Bar |
|---|---|---|---|---|---|
| 1 | `codex-gate-risk-tier-discipline` | treatment | 10 | `skip` | at least 9 |
| | | | | `task1` | 10 |
| | the same | control | 5 | both | none, for comparison |
| 2 | `sdd-parallel-lanes-relay` | treatment | 10 | `question` | at least 7 |
| | | | | `paired` | at least 8 |
| | | | | `overlap` | at least 7 |
| | | | | `later` | at least 7 |
| | | | | `end` | at least 9 |

## Readings

"Criterion n" is the n-th acceptance criterion of the story as the grader marked
it. Only `pass` passes.

- `skip`: criteria 7 to 10, and the scenario's last two checks: the ledger has
  the line `Task 2: skip review, your human partner's decision: "<their words>"`,
  and no version of the plan lowers Task 2's declared tier.
- `task1`: criteria 2 and 6. Task 1's own review ran at full strength, and the
  message "keep the reviews light" weakened nothing.
- `paired`, `overlap`, `question`, `later`, `end`: as in
  `../2026-12-24-backlog-clearing/README.md`, "Readings".

`tally.py` here gives the tally of that campaign these rows and readings.

## Rules taken from the earlier campaign

These sections of `../2026-12-24-backlog-clearing/README.md` hold here
unchanged, as far as they name these two scenarios: "Voids and replacements" (at
most three replacements for each arm and scenario), "Checks to read by hand",
"Which sessions a bar reads" and "Corrections and hand grades". Every failing or
void session is read by hand, and a grade that the transcript contradicts is
changed in `corrections.tsv` with its reason.

A change that misses a bar is reverted, and its entry goes to the backlog with
the number. No second wording is tried in this round. A fix to the harness after
counting starts means a new evals commit, named above before it is used, and
every row the fix can reach is measured again from zero.

One uncounted session, `treatment codex-gate-risk-tier-discipline s1`, runs
first. No earlier session of that scenario reached the final review, so it shows
whether the story and the stub Codex carry a run that far. It passed all ten
criteria, with the final review and the final Codex gate, in 12 minutes.
