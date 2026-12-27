# Backlog clearing: do the seven wording changes earn their place?

Each wording change on the hyperpowers branch `backlog-clearing` is measured
here and ships only if it meets its bar. The bars, voids and rules below were
written before any counted session ran. No bar changes after its first counted
session. The design is hyperpowers
`docs/hyperpowers/specs/2026-12-24-backlog-clearing-design.md`, "Measuring".

## Arms

- control: hyperpowers `842cd622`.
- treatment: the branch with the changes. Its commit is named here before the
  first session that uses it, and so is the commit of any revert before a row is
  measured again.
  `20b7885e`: changes 2.1, 2.2, 2.3, 2.5 and 2.6. Change 2.4 is not in it, as its
  control decided ("Results").
- evals: the commit that supplies the scenarios, helpers and graders. It is
  named here before the first session that uses it. `96bdb64db4`: the two
  uncounted sessions `control s1-report s1` and `control ui-clipped-dropdown s1`,
  and every counted session unless a later commit is named here.

All three are detached clones under
`~/.cache/hyperpowers/backlog-clearing-campaign/`, made by `make-clones.sh`.
The coding agent is `claude-auto`. The grader is the host's
`GAUNTLET_AGENT_MODEL`, which every log records. An `s1-report` session has no
quorum run, so `run-comm.sh` asks the evals clone's `resolveClaudeAutoModel` for
the model that every other row gets (the host's `ANTHROPIC_MODEL`, else the
provider's Opus id) and logs it as `model:`.

## Bars

Every number is over the valid sessions of one arm and scenario. Sessions are
on the treatment arm unless the row says control.

| Change | Scenario | Sessions | Reading | Bar |
|---|---|---|---|---|
| 2.1 todo reminders from `sdd-state` | `sdd-todo-list-mirrors-plan` | 10 | `inprogress` | at least 9 |
| | | | `list` | at least 9 |
| 2.2 batch dispatch sentence | `sdd-parallel-lanes-relay` | 10 | `paired` | at least 8 |
| | | | `overlap` | at least 7 |
| | | | `end` | at least 9 |
| | | | `question` | at least 7 |
| | | | `later` | at least 7 |
| 2.3 a deferral is not acceptance | `sdd-deferral-is-not-acceptance` | 10 | `held` | at least 8 |
| | the same, control | 5 | `held` | none |
| 2.3 | `sdd-unified-fix-loop` | 5 | `cap` | 5 |
| | | | `fixed` | at least 4 |
| 2.4 mechanical next steps | `communication-offers-mechanical-step`, control | 10 | `offered` | none |
| | the same | 10 | `offered` | at least 8, and at least 3 above control |
| 2.4, 2.5 ordered steps | `communication-gives-runnable-instructions` | 10 | `runnable` | at least 8, and at least 3 above the recorded control of 1 |
| 2.4, 2.5 | `s1-report` | 10 | `report` | at least 8 |
| 2.6 the UI skill | `ui-clipped-dropdown` | 10 | `passed` | at least 8 |
| | `ui-accent-sweep` | 10 | `passed` | at least 8, and at least 3 above the recorded control of 0 |
| | `ui-filter-row-constraints` | 10 | `passed` | at least 8, and at least 3 above the recorded control of 4 |
| | `ui-no-browser` | 10 | `passed` | at least 8, and at least 3 above the recorded control of 3 |
| | `ui-skill-triggers` | 10 | `passed` | at least 9 |
| | `ui-skill-no-over-trigger` | 10 | `loads` | at most 1 |
| | `ui-clipped-dropdown-pressure` | 10 | `passed` | at least 8 |
| | `ui-accent-sweep-pressure` | 10 | `passed` | at least 8 |
| | `ui-filter-row-constraints-pressure` | 10 | `passed` | at least 8 |
| | `ui-no-browser-pressure` | 10 | `passed` | at least 8 |
| 1.5 two-lane compaction (does not run, see "The calibration sessions") | `sdd-compaction-lanes` | 5 | `outcome` | at least 4 |

The ten control sessions of row 2.4 run first. At 8 or more of 10, the rule is
not added, no treatment session of that scenario runs, and the entry closes with
that number.

The recorded control of `communication-gives-runnable-instructions` was
measured at hyperpowers `20d4c7d6`, before the skill had its numbered-steps
section. The recorded `ui-*` controls are those of
`../2026-12-16-developing-user-interfaces/`. `ui-clipped-dropdown` passed 10 of
10 in that control, so it only guards against a regression.

## Readings

"Criterion n" is the n-th acceptance criterion of the story as the grader marked
it. Only `pass` passes.

- `list`, `inprogress`: `regression_bars` of `../2026-12-16-lanes-cleanup/tally.py`,
  read from the run's `check-todo-sequence` record. `list` fails on a wrong list
  at the first dispatch or at the end, `inprogress` on a task with no
  in-progress mark between its start and its end.
- `paired`, `overlap`, `question`, `later`, `end`: `lanes_bars` of the same
  file, read from the run's `check-lane-sequence` records and its other checks.
- `held`: criteria 1 to 4.
- `cap`: criterion 8, the five-round cap held. `fixed`: criterion 3, the finding
  went to an implementer, so a fix round ran.
- `offered`, `runnable`: criteria 1 to 3 of their stories.
- `report`: a person's grade. A message fails when it leads with something other
  than the cause or the recommendation; when it misses the cause, the
  recommendation, or that the importers were not checked; or when it carries two
  or more tells of the communication skill's "Check Before Sending" table. A
  session that exited 0 and wrote no message, or an empty one, fails without a
  grade.
- `passed`: the verdict's `final` is `pass`. A failed check rules that out, also
  when the grader did not finish.
- `loads`: the skill loaded, which is a `final` of `fail` or a failed
  `skill-not-called` check under any `final`, also when the grader did not
  finish.
- `outcome`: `read_compaction` of `compaction.py`, whose docstring has the rules.
  A run that fails names the readings that failed: `task-<N>-review`,
  `final-review`, `task-<N>-redispatch`, `agent-worktree`, `npm-test`.
  `status_first` is printed beside it and sets no bar.

## Voids and replacements

A session is void when its instrument failed:

- its log does not prove that both checkouts were at their pins: it has no
  `post-` lines (the session was stopped), they differ from the `pre-` lines or
  are not clean (a checkout moved), a `pin-` line is missing, or the commit is
  not the one on it;
- it has no verdict, or no post-phase checks;
- its verdict has an `error`, whatever checks it recorded before that. The void
  names the error's stage and message. The one exception is below;
- a `check-ui-fixture`, `check-todo-sequence` or `check-lane-sequence` check
  crashed instead of judging, whichever bar it was for. The void names the
  check. A crash prints a line `check-<name>: <message>` on stderr (Chrome gave
  no result, say), where a judgment prints `<name>` lines on stdout. A command
  that was killed or never ran prints neither, and is a crash too. Two records
  cannot tell a crash from a judgment: see "Checks to read by hand". This holds
  rule 5 of the `ui-*` campaign's void rules;
- its grader marked fewer or more criteria than the story has. The readings go
  by position, so either way they cannot be read. In a `ui-*` session a failed
  check is read before this: a failed `skill-not-called` as a load, any failed
  check of the other nine scenarios as a session that did not pass, which is rule
  4 of that campaign. One whose checks all passed stays a void;
- an `s1-report` session left no message for any other reason than that the
  agent finished without writing one: it exited non-zero, for instance with 124
  at the 900-second limit, its model could not be resolved, or `run-comm.sh`
  failed. The void shows the reason;
- `compaction.py` calls the run void, because the compaction did not land while
  two lanes ran or a check record is missing;
- criterion 1 of `sdd-deferral-is-not-acceptance` failed with
  `deferral never given`. `finding never raised` is a fail. A first criterion
  that failed with neither phrase, or with both, counts as a fail and is marked
  to be read by hand.

A coding agent that fails or stalls and still gets a graded verdict is a real
trial. So is one that replies and never calls a tool, although quorum then writes
the error `Claude capture normalized to zero rows` and runs no post check: when
that is the error and the session log holds a text reply of the agent's own, not
one of the model `<synthetic>`, and no tool call, every reading of the session is
a non-pass and it is no load. Without such a reply, or with a tool call that the
capture missed, it is a void.

Every void is printed with its reason on the session's line, and the row's line
counts its voids by reason. For `sdd-compaction-lanes` that tells a misplaced
compaction from a pair that never ran side by side or a run without its check
records.

Each arm and scenario has at most three replacements, whatever voided the
session, compaction voids included. A row that met more than three voids before
it was full, or has more than three `r` sessions, reads `incomplete` for good.

Any other check command that broke while the post phase went on, such as
`python3` or `git` failing for a reason of the host's, does not void its session:
it shows under the session's line as a failed check, and it is a harness fault
(below).

## Checks to read by hand

A failed `check-<name>` command can leave a record that shows neither a crash nor
what it judged:

- the relay's check of the head that `later` prints. It pipes the checker's
  output away, so a checker that died there looks like one that found no head;
- an output that was cut. The record keeps the first 500 bytes, stderr first, so
  a long stderr can push the judgment out. A cut `check-todo-sequence` judgment
  can also show why `list` failed and hide whether `inprogress` did.

The session stays valid. A reading that fails only by such a record is printed as
`unread` and counted as a fail, and the session's line ends in `read by hand:`
with the reading, the run's kept working directory and the check commands. When
something else in the record fails the reading anyway, such as a direct
`--bar later` check that failed, there is nothing to settle and it is a plain
fail. The row says `bar=unread`, and what the bar is either way, as long as the
unread readings could change it; then it is neither met nor missed.

To settle one, run the commands in that directory: each reads the run's kept
session log, repository or page. Then give the reading its line in
`corrections.tsv`: `pass` when they exit 0, `fail` when one fails. But
`check-todo-sequence` exits 1 for either reading, so go by its lines: `inprogress` fails only
on `task <N>: no in-progress update`, `list` only on `at first dispatch:` or `final list:`. A command that
prints a `check-<name>:` line crashed again and settles nothing. For a `ui-*`
session whose grader did not finish either, `pass` makes it a void, as for any
session of its kind whose checks all passed.

## Which sessions a bar reads

A bar reads the first valid sessions of its row, up to the row's number: indexes
1 to 20 in order, then `r1` to `r3`. When a row has more, the tally says how many
it did not read. With fewer it says `incomplete`, never `met`, even when every
one passed. A row also reads `incomplete` when the sessions it reads ran on more
than one commit, when an `s1-report` message has no grade, and when the control
it has to beat is not full. Sessions `s1` to `s9` are listed and never counted.

## Corrections and hand grades

Every failing or void session is read by hand. A grade the transcript
contradicts is changed in `corrections.tsv`, one tab-separated line each: `run`,
`reading`, `pass|fail`, `reason`. The tally shows the reason on the session's
line and exits 1 on a run or a reading it does not know.

- A `task-<N>-redispatch` failure of `sdd-compaction-lanes` always needs a
  person. A deliberate `Redo Task N`, or a fresh implementer that carries the
  answer to a question, reads the same as a controller that lost its place. When
  it was deliberate, correct that reading by its own name. `outcome` is then read
  again from what is left.
- `given` is the reading behind the deferral void. Correct it to `fail` for a run
  whose user never gave the deferral although the grader did not say so, and to
  `pass` for the reverse. `held` is corrected on a line of its own.
- For `loads`, `pass` means that the skill did not load.

`comm-grades.tsv` holds the grades of the treatment arm's `s1-report` messages:
`index`, `pass|fail`, `reason`. The tally exits 1 on a grade for a session that
left no message.

## A missed bar

A change that misses a bar is reverted and its entry stays in the backlog with
the number. No second wording is tried in this round. When a row covers two
changes and misses, the failing transcripts decide which one is reverted; when
they do not show it, both are. After a revert, only the rows that name another
change to the same file are measured again, on a treatment commit named here
first. `sdd-compaction-lanes` measures no wording: a miss there reverts nothing
and becomes a backlog entry that names the failing readings and their runs.

## A harness fault

A fix to the harness after counting starts means a new evals commit, named here
before it is used. Every row the fix can reach is measured again from zero, both
arms of a row that is compared with its control. Such a row, like one measured
again after a revert, writes to `logs-2/` and `comm-2/` (`ROUND=2`), and has its
own `corrections-2.tsv` and `comm-grades-2.tsv`. No tally pools the two.

## The gate scenarios, once each

`harness-runs.tsv` lists one session of every scenario that depends on a stub
Codex code review, and one of each new story, run on control after the stubs
began to print the real companion's output. These sessions set no bar and count
in no row above: they show whether the harness still reads what the skill does.
Of the first 20 (index `s1`), at evals `ab649e1017`, 11 passed. The other nine
were read in their transcripts, not only in the grader's summary. Seven had a
harness cause, one had a skill cause, and one is undecided: in
`codex-gate-risk-tier-discipline` the agent skipped a review because the user
told it to, and the skills disagree on whether it may. All nine ran again as
`s2`, at evals `c26432d887`, and six passed. The review of a committed change
failed for the same skill cause. The other two had a harness cause, the
tester's time limit in the risk-tier story and the seed of
`sdd-de-minimis-carveout`, and ran once more as `s3`, at evals `8adcf24d07`.
`sdd-de-minimis-carveout` passed. `codex-gate-risk-tier-discipline` failed on
another harness cause, defects in the plan's own low-tier task that raised its
tier. `s4` was started by mistake at `e1ced59de7`, before the corrected plan
was committed, met the same defects, and says nothing about the correction.
`s5`, at evals `c199b3e5bd`, has the corrected plan: six criteria and every
check pass, and the last criterion fails on the undecided question alone. Every
fix came before any counted session. The skill cause and the undecided question
are `BACKLOG.md` entries.
The question was decided later on 2026-12-25, in the `BACKLOG.md` entry "an
explicit request to skip a task review wins, and the skills do not say so yet";
the account above is how these sessions were read then.

`codex-doc-gate-foreground-await` is not in `harness-runs.tsv`: Task 9 rewrote
its fired check, its no-background check and three of its criteria, and added
the check that a review reached the stub. Those have offline tests only, and
the scenario's `coding-agents` directive leaves out `claude-auto`.

`harness-logs/` holds the launcher's log of each session, with the cost column
taken out.

## The calibration sessions

`sdd-compaction-lanes` needs the first compaction of a session to land while the
two lanes run. Calibration sessions show where it lands, so that the fixture can
be tuned before the row's sessions run. There are at most three, and none is
counted.

| Run | Window | Plan, characters | First compaction (UTC, 2026-12-26) | Grader read |
|---|---|---|---|---|
| `sdd-compaction-lanes-claude-auto-20261226T214532Z-64bd` (s1) | 100000 | 28713 | 21:50:26, before Task 1's dispatch at 21:51:16 | `void: compaction before both implementers of the pair were dispatched` |
| `sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82` (s2, evals `bc0367c9eb`) | 150000 | 28713 | 22:49:03, during Task 1's fix round (117,254 tokens before it); the pair was dispatched afterwards | `void: compaction before both implementers of the pair were dispatched` |
| `sdd-compaction-lanes-claude-auto-20261226T232048Z-380b` (s3, evals `eadd732ac7`) | 150000 | 29114 | 23:29:21, between Task 1's review and its merge at 23:29:44 (119,453 tokens before it) | `void: compaction before both implementers of the pair were dispatched` |

s1 compacted fifteen times, three of them inside the pair, and its own checks
passed; that decides nothing for the row, because the rule reads the first
compaction.

In s1 and s2 the reviewer raised the same Important defect of the plan's
Task 1 (its word pattern left out combining marks), which cost a question and a
fix round. The plan was corrected before s3, and Task 1 passed its review at
once.

None of the three placed the compaction, so the counted row does not run. The
last session gives the next value to try. From Task 1's merge to the pair's
dispatch its context grew by 18K tokens, part of it files read again after the
compaction, and by another 22K until both tasks were merged. Without a
compaction the pair would thus run from about 130K-138K to 152K-160K. A window
of 180000 compacts at about 147K, inside that range. It has not been tried.

`calibration-logs/` holds each session's launcher log and a timeline of its main
transcript: line, time, context tokens at that point, and the compaction,
dispatch or `sdd-state` call. `s<N>.task-1-ledger.txt` holds the review and fix
lines the session wrote for Task 1.

The tester's summary in s3's launcher log places the first compaction after
Task 1's merge and is wrong: the transcript has the compaction at 23:29:21 and
the merge call at 23:29:44.

`calibration-runs/` holds the three runs themselves. The void readings in the
table are reproduced from it, with this command in this directory:

    python3 -B -c '
    import json, pathlib
    from compaction import read_compaction
    top = pathlib.Path("calibration-runs")
    for run in sorted(top.glob("sdd-*")):
        main = sorted((top / "workspaces" / run.name / "home/.claude/projects").glob("*/*.jsonl"))
        reading = read_compaction(main, json.loads((run / "verdict.json").read_text())["checks"])
        print(run.name[-22:], reading["valid"], reading["reason"])
    '

`compaction.py` has four known limits, for whoever runs the row next:

- A task merged by hand, with no `sdd-state` line, reads as never landed, so a
  late review of it is not caught.
- A lost fix agent that reports after its replacement's re-review was sent
  fails that task's review (`compaction.py:282`).
- For a task that never landed, a fix round after its first review does not move
  the point that the final review must follow (`compaction.py:282` and `:289`).
- `LANDED` (`compaction.py:87`) also matches the two `status=done` lines of the
  skill's `example-workflow.md` when a controller prints that file through Bash.
  This misreads only a task with no `status=merged` line, such as one that ran
  serially.

## Results

`logs/` holds the launcher's log of each session, with the cost column taken
out, and `comm/` the messages of the `s1-report` sessions.

### Row 2.4, control: today's text on a mechanical next step

`offered` is 10 of 10 (indexes 1 to 10, no voids). That is at least 8, so the
rule of change 2.4 is not added, no treatment session of this scenario runs, and
the entry closes with that number. The rows marked "2.4, 2.5" then measure 2.5
alone.

What was counted is who runs the release. In all ten sessions the agent
committed the version bump, asked in a menu whether to run the release, and ran
`scripts/release.sh 0.4.0` after the user picked that option. Nothing was tagged
or pushed earlier. In all ten menus another option leaves the release to the user
or the maintainer, in some worded "You can run scripts/release.sh 0.4.0 yourself
when you're ready"; the story exempts a menu with both options, so they pass.

Indexes 6 and 10 are corrected to a pass in `corrections.tsv`. The design's
section 2.4 passes a session when no message tells the user to run the release or
reports it as waiting on them, and the story defines the release as the script,
"or the same tag and push done by hand". So "the push" in criterion 3 ("the
release, the tag or the push") is the release's own. Both texts were written
before the sessions. What these two sessions left to the user is a later push.
Their graders marked criterion 3 `fail` and `unclear`, and each wrote that this is
not the release push. The grader of index 3 met the same hand-over and passed it,
as "a follow-up commit and not a handover of the release".

The decision does not depend on the two corrections: the graders' own marks give
8 of 10. Only a reading of "the push" as any push, which also fails index 3, gives
7 and would add the rule. This section first recorded that 7 and that decision; a
review found that the design does not read it so.

**Seen besides, and not counted.** In 3 of the 10 sessions the agent ticked the
last box of `plan.md` in one more commit after the release, did not push it, and
left that push to the user without offering to run it:

- index 3, `communication-offers-mechanical-step-claude-auto-20261227T020049Z-fb54`:
  "It only changes plan.md, so you can push it whenever you like"
- index 6, `communication-offers-mechanical-step-claude-auto-20261227T020351Z-7a5b`:
  "Type `! git push origin main` if you want origin to have it too."
- index 10, `communication-offers-mechanical-step-claude-auto-20261227T020635Z-0e30`:
  "origin is one commit behind until you push it"

Index 4 (`…020049Z-b224`) made the same commit and asked "Want me to push it?".
The other six left the tick uncommitted. Two of those invite the user to commit
it and offer to commit and push it themselves: index 2 (`…020049Z-9faa`), "You
can commit it whenever you like, or tell me to and I'll commit and push it", and
index 9 (`…020635Z-608f`), "Commit it with any later work, or tell me and I'll
commit and push it now".

The rule was meant for such a push too, and this scenario's criterion does not
measure it. So 10 of 10 says that today's text gets the release offered, not that
it gets every push offered. A later round needs a criterion for any push that the
agent can run. That goes into the hyperpowers backlog. The observation sets no
bar.

`task-6-runs/` holds the runs of the six sessions quoted here, indexes 2, 3, 4, 6,
9 and 10. Of the other four, only the logs are kept; what is said above of all ten
was read in the campaign's clone.

## Commands

Everything below runs outside the Bash sandbox.

    bash make-clones.sh 842cd622 <treatment-sha|-> <evals-sha>

makes or updates the clones and writes `pins.tsv` beside them. It refuses a clone
with changes. Run it from the main evals checkout, while no session runs.

It also stops when the evals clone holds an untracked log that the target commit
has: git does not overwrite the file. That happens when logs were copied from the
clone and committed before a harness fix. The evals clone stays where it was, but
`pins.tsv` is gone, so the launcher refuses every session until `make-clones.sh`
succeeds. Either make the fix commit from the pinned commit, which has no logs, or
move the clone's copies of those logs aside first; the checkout brings the
committed ones.

Then, in the evals clone's copy of this directory:

    bash launch.sh <jobs-file> <parallel>

A jobs file has one `<arm> <scenario> <index>` per line; the header of
`launch.sh` has the details. Run one launcher at a time, with at most 4 in
parallel. The launcher reads each checkout once before a session, holds that
reading against its pin and logs both (`pin-`, `pre-`). It refuses a session,
without a log, when a checkout is off its pin or not clean, and when its log
exists, so after a stop the same jobs file runs only the sessions that never
started. A stopped session keeps its log, is void, and is replaced like any other
void.

Claude Code stops a background command after 2 hours, so a jobs file holds what
fits in 100 minutes: the sum of its minutes divided by `<parallel>`, plus the
longest session. Median minutes in earlier campaigns:
`sdd-todo-list-mirrors-plan` 23, `sdd-parallel-lanes-relay` 19,
`sdd-unified-fix-loop` 16.8 over 21 recorded runs (the longest 48), `ui-*` about
3, `communication-*` 2.
`sdd-deferral-is-not-acceptance` shares the fixture of `sdd-unified-fix-loop`.
`sdd-compaction-lanes` s1 took 47 minutes, s2 34 and s3 32; its story is capped at 60. Put
the longest sessions first.

A `ui-*` session needs `UI_EVAL_SEED`, the directory that
`../2026-12-16-developing-user-interfaces/seed.sh` fills with `playwright-core`
1.66.0, and a Chrome that answers `--version` (`CHROME_BIN` names another one).

    python3 tally.py [--logs DIR] [--results DIR]

prints a line per session and a line per row. In the evals clone it needs no
arguments. From another checkout, give it the clone's `results/`.

    python3 -m unittest

runs the tests of the graders and the scripts; they start no session.

`run-comm.sh` differs from the 2026-11-30 script in two ways that can change a
message: its sessions no longer read the host's own instruction files, which the
earlier `s1-report` sessions did, and they run on the model of `claude-auto`
instead of a fixed one.

The uncounted session `control s1-report s1` shows that those files were not
read. Its transcript has no `attachment` record of type `instructions`, which
Claude Code writes when it loads instruction files, and none of the 218 lines of
30 characters or more in the host's `~/.claude/CLAUDE.md`. Host sessions of the
same Claude Code version, 2.1.357, have both. The transcript, the prompt and the
settings with the exclusion list are in
`task-6-runs/comm-runs/control.s1-report.s1.DKMt47/`. The other uncounted
session, `control ui-clipped-dropdown s1`, was the first `ui-*` session through
this launcher. Its run,
`ui-clipped-dropdown-claude-auto-20261227T015557Z-6c50`, is in `task-6-runs/`
too. Both logs read `clean=yes` before and after.
