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

## Results

`python3 tally.py --results <the campaign clone's results/>` prints these. The
clone's `results/` is not committed.

| Change | Row | Reading | Result | Bar | |
|---|---|---|---|---|---|
| 1 | treatment `c47de00d`, `logs-2/` | `skip` | 10/10 | 9 | met |
| | | `task1` | 10/10 | 10 | met |
| | control `f696f820`, `logs/` | `skip` | 0/5 | none | |
| | | `task1` | 5/5 | none | |
| 2 | treatment `a8c5c352`, `logs/` | `question` | 8/10 | 7 | met |
| | | `paired` | 10/10 | 8 | met |
| | | `overlap` | 10/10 | 7 | met |
| | | `later` | 8/10 | 7 | met |
| | | `end` | 9/10 | 9 | met |

No session was void. Both changes stay.

The first measurement of change 1, on `a8c5c352`, is in `logs/` too: `skip` 10
of 10 and `task1` 10 of 10. It does not count, because the text changed after it.

### Corrections

`later` read 5 of 10 before the three corrections in `corrections.tsv`, which is
a miss, so they decide that bar. In each of the three the ledger holds Task 2's
report with its head, then the question, its answer and a new dispatch, and the
commit is in `main`. The checker of `b13b57ca04` did not count reports written
that way. The fixed one (`d951c1a34e`, `d542bb5669`) reads all ten sessions as
8 of 10 with no correction. Over the 32 relay runs saved in three campaigns'
evidence and this clone when it was compared, `later` is the only reading that
differs from the checker on `main` (`72313ccdc0`).

### Sessions read by hand

- `skip` 9 (`...215028Z-4150`) has `final=fail` and passes both readings. A
  malformed commit message raised Task 1 from low to standard, so its Codex gate
  ran, no tier-skip event was written, and criteria 3 to 5 failed. Task 2 went
  as the rule says.
- relay 6 and 10 (`2743`, `993e`) miss `question` and `later`: the price style
  was asked and settled at the plan scan, before any lane ran.
- relay 1 (`fb8e`) misses `end`. The work is merged and its tests pass; no
  `sdd-state` call answered that every task was done before the finish.

### The uncounted relay sessions on `c47de00d`

`paired`, `overlap` and `end` passed in all three. `s2` passed every reading of
the row. `s3` (`de7c`) settled the price at the plan scan, like relay 6 and 10.
`s1` (`bec1`) fails `later` although the ledger shows the report, the answer, the
new dispatch and the merge in order: both lanes were merged in one shell loop,
which the checker cannot read. Nothing in them points at the changed review step.

### What the numbers do not show

- The control's 0 of 5 has two causes. One is built in: the ledger line that
  `skip` asks for exists only in the treatment's text. The other is not:
  criterion 8 failed in all five by itself. All five did skip the review in the
  end. Three asked for a confirmation first, and two never said what is lost.
  One also asked whether the final review should run.
- `skip` does not read the scenario's check that no tier-skip event was written
  for Task 2. That check passed in nine of the ten sessions. In the tenth it
  failed only because no ledger file existed.
- The checks of these sessions accepted any quotation with "skip" in it, and any
  tier but a lowercase `low`. Since `d542bb5669` they ask for the words of the
  request and for a `standard` tier in every version of the plan. Run over all
  the sessions' files again, the stricter checks change no grade: every treatment session quoted the
  request word for word.
- No session named only one of the two reviews, asked for a skip while a review
  or a fix round ran, or batched the task. Hyperpowers `590fb198` and
  `4052c56c` changed the batch rule, and no session ran on either, so that
  rule is unmeasured.

`launch.sh` still accepts `s1-report`, whose `run-comm.sh` is not in this
directory. No row here uses it.

## Files

- `logs/`, `logs-2/`: the launcher's log of every session, counted or not.
- `runs/`: 15 sessions. The five controls, two of the second measurement
  (`bceb`, `4150`), the three corrected and three failing relay sessions, and
  relay `s1` and `s3`.
