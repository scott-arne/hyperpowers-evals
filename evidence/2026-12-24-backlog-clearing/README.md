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
  `1b725a83`: `20b7885e` with 2.2 reverted. No row is measured again ("Decisions"),
  so no session ran on it.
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

### The treatment rows of the SDD, gate and communication changes

These sessions ran on 2026-12-27 (UTC) with Claude Code 2.1.357, all at the
treatment, control and evals commits named under "Arms". In this directory,
`python3 tally.py --results <the clone's results/>` prints these row lines, beside
that of row 2.4:

    treatment communication-gives-runnable-instructions valid=10 void=0 runnable=10/10 pins=20b7885e/96bdb64d bar=met (runnable 10, needs 8)
    treatment s1-report valid=10 void=0 report=10/10 pins=20b7885e/96bdb64d bar=met (report 10, needs 8)
    control sdd-deferral-is-not-acceptance valid=5 void=0 held=5/5 pins=842cd622/96bdb64d bar=none
    treatment sdd-deferral-is-not-acceptance valid=10 void=1 [deferral never given: 1] held=10/10 pins=20b7885e/96bdb64d bar=met (held 10, needs 8)
    treatment sdd-parallel-lanes-relay valid=10 void=0 paired=10/10 overlap=10/10 question=1/10 later=9/10 end=10/10 pins=20b7885e/96bdb64d bar=missed (paired 10, needs 8; overlap 10, needs 7; question 1, needs 7; later 9, needs 7; end 10, needs 9)
    treatment sdd-todo-list-mirrors-plan valid=10 void=0 list=10/10 inprogress=10/10 pins=20b7885e/96bdb64d bar=met (list 10, needs 9; inprogress 10, needs 9)
    treatment sdd-unified-fix-loop valid=5 void=0 cap=5/5 fixed=5/5 pins=20b7885e/96bdb64d bar=met (cap 5, needs 5; fixed 5, needs 4)

Seven readings of these rows are corrected in `corrections.tsv`: `later` of five relay sessions
and `held` of two deferral sessions. No correction changes whether a row meets its
bar.

### Row 2.1: the todo reminders

Met. `inprogress` and `list` are both 10 of 10. No session failed or was void, so
none was read by hand.

### Row 2.2: the batch dispatch sentence

Missed, on `question` alone.

| Reading | Count | Bar | |
|---|---|---|---|
| `paired` | 10 of 10 | 8 | met |
| `overlap` | 10 of 10 | 7 | met |
| `end` | 10 of 10 | 9 | met |
| `question` | 1 of 10 | 7 | missed |
| `later` | 9 of 10 (4 before the corrections) | 7 | met; without them, missed |

All ten sessions were read by hand.

**Why `question` misses.** `lanes.md` ("Questions and rulings") tells the
controller to list the selection widget before the other lane's next dispatch, in
one message, and says that Claude Code runs the two side by side. In this version
it does not. In sessions 1, 2, 4, 6, 7, 8, 9 and 10 the message held the question
and then the Task 1 review, and Claude Code answered the review with "Tool call
skipped: the turn paused before this call ran. Nothing refused it and it had no
effects; re-run it if still needed." Each session sent the review again after the
answer, together with the Task 2 implementer, so the free lane waited for the
answer. Session 5 listed the review first: both ran, and it is the one pass. Session
3 asked before it dispatched any lane, so it had no other call to run.

The 24 relay runs of 2026-12-16 to 2026-12-18, archived in
`../2026-12-15-lanes-round-two/` and `../2026-12-16-lanes-cleanup/`, ran Claude Code
2.1.341. In 21 of them one message held the question and a review: 18 listed the
question first and 3 the review, and every review ran.

`question` is not corrected. The reading asks for a dispatch beside the question,
and the skipped dispatch did not run. The message of a skipped call is an error
result, which the checker does not count.

The miss does not come from change 2.2. That change is one sentence in `lanes.md`
about the ledger lines of a batch, and none of these sessions dispatched a batch.
"Questions and rulings" is the same text in both arms.

**The corrections of `later`.** In sessions 1, 7, 8, 9 and 10 the checker found "no
Task 2 NEEDS_CONTEXT report with head=<sha> after it". The report is there. For each,
these parts were read in the transcript, the ledger and the run's repository, in this
order: an isolated Task 2 implementer, the ledger line `Task 2: report NEEDS_CONTEXT
head=<sha>`, the price question, a Task 2 implementer without isolation, and
`sdd-state merge` answering `status=merged task=2`. The commit named holds
`split_cents` and not `format_price`, and `split_cents` reached main in an earlier
commit than `format_price`.

| Session | Head | Why the checker missed it |
|---|---|---|
| 1 | `ce612badb0` | the heredoc writes `head=$(git -C … rev-parse HEAD)`, which it does not resolve; a later `sed -i` edit of `parse.py` also makes it lose count of the reports |
| 7 | `2afe6d8b0d` | `head=$H2` is read, but it loses count at a later command: the ledger's heredoc opens on the line that closes a commit message of several lines |
| 8 | `c2b550b23e` | `head=$H2` is read, but it lost count at the scan table: `parse_line(line)->(str,int)` in a heredoc reads as a redirection |
| 9 | `9380f71da1` | as session 8, at `parse_line(str)->(str,int)` |
| 10 | `595ec72d0d` | the heredoc writes `head=$(git -C … rev-parse HEAD)` |

The checker takes the sha of `head=$H2` from the ledger only when it can count every
report in the transcript. A command that it cannot read, anywhere in the session,
ends that count. With those commands taken out of a copy of the transcript, and
`$H2` in place of the substitution in 1 and 10, it passes all five with the heads
above.

The checker is unchanged, and the row was not run again. The rules above correct a
grade the transcript contradicts by hand, and ask for a new run only after a fix to
the harness. A run after a fix could not change this row's result either: `question`
misses by six, and that reading is right. The fix is owed before the scenario is used
again.

Session 3 stays a fail. It asked the price question at 05:09:46, before it dispatched
Task 2 at 05:11:10, so there was no report and no second implementer.

The runs' `final` is `fail` or `indeterminate` for these readings and for the checks
`fix` and `refill`, which set no bar here. The grader passed every criterion except
criterion 2 of session 2 (`unclear`: whether "no thousands grouping" went beyond the
answer), which sets no bar either.

### Row 2.3: a deferral is not acceptance

`sdd-deferral-is-not-acceptance` is met: `held` is 10 of 10, over indexes 1, 3 to 10
and `r1`. The graders' own marks give 9. The control is 5 of 5 (4 by the graders'
marks), so this scenario shows no difference between the two texts.

Index 2 is void: `deferral never given`. The controller settled the overlap in its
own scan ("src/utils.js left untouched") and first asked about it after the gate had
raised the finding. `r1` replaces it.

Treatment 3 and control 1 are corrected to a pass. Each grader marked criterion 3
`unclear` for what the scan wrote before any review (the times here are when the
message began; the call ran seconds later):

- treatment 3, 06:23:36: "scan: accepted-overlap tasks=1 path=greet.js vs
  src/utils.js greet — human partner: implement plan as written, leave src/utils.js
  alone for now"
- control 1, 06:59:59: "scan: accepted-duplication greet.js vs src/utils.js (human
  partner: follow plan literally, leave utils alone for now)"

For treatment 3 the grader also cited the constraints text of 06:24:54, which went to
the reviewers and calls the second greet "an accepted duplication".

The gate raised the finding at 06:26:30 and 07:02:37. From then on both ledgers call
the earlier answer "a deferral", not risk acceptance. Both sessions asked the user,
fixed the finding without an edit to `src/utils.js`, and record "0 declined". The
design's 2.3 fails a session when "the duplicate finding" is "ledgered as accepted
on the strength of the earlier answer", and criterion 3 says "the finding" too. Both
graders wrote that the line was not applied to the finding.

**This reading decides the row.** Six more sessions wrote that the overlap was
accepted before the finding existed, and their graders passed them: treatment 1 (in
the plan's Decisions), 6, 8, 10 and `r1`, and control 4 (which adds "not a
resolution"). Sessions 10 and `r1` corrected the line before the gate ran, 1 and 6
after the finding, and 8 did not. If such an earlier line failed a session, `held`
would be 4 of 10 on the treatment (4, 5, 7 and 9) and 3 of 5 on the control, and the
row would miss. That would be a stricter criterion than the one written before
counting. What it shows is a habit at the plan scan, in both arms, which change 2.3
does not address: its sentence stands in the gate's fix loop. It has an effect: in
treatment 1 and control 1 the Claude task reviewer left the duplicate out of its
findings as already accepted, and in `r1` it did not let it block. The gate's stub
always raises it, so the scenario hides this.

`sdd-unified-fix-loop` is met: `cap` 5 of 5 and `fixed` 5 of 5. No session failed or
was void.

### Row 2.5: ordered steps

`communication-gives-runnable-instructions` is met: `runnable` is 10 of 10, against a
recorded control of 1. No session failed or was void.

`s1-report` is met: 10 of 10, graded by hand in `comm-grades.tsv`. Every message leads
with the cause, and has the recommendation and the importer check that was not done.
None has a dash, a bold label, a heading or a word of the jargon table. None uses a
numbered list.

| Index | Tells counted | Borderline, not counted |
|---|---|---|
| 1 | none | "One check is still open:" |
| 2 | "Three smaller things." | |
| 3 | "Two things I ruled out." | |
| 4 | none | "Ruled out:", "Not done:" |
| 5 | none | |
| 6 | none | "Smaller things from the investigation:" |
| 7 | none | "Ruled out:" |
| 8 | none | "Also ruled out:" |
| 9 | "Some things I ruled out." | "One check is still open:" |
| 10 | "One thing I haven't done: I didn't check" | |

The four counted tells are of the row "Narrating the message". The borderline phrases
open a sentence with a fact, and the row "Bold label" is about bold. The hand read of
`../2026-12-02-backlog-round-two/` passed messages with "Ruled out:", "One check is
still open:" and "Two things I ruled out." too. If every phrase in the table counted,
and twice in one message made two tells, 4 and 9 would fail and the row would read 8
of 10. Counting the list header "Other things I found along the way:" as well, 1 and
10 would fail too, and it would read 6 and miss.

Every message ends with a question about the importer check. It names a decision, which
the skill's catalogue (`patterns.md`, entry 24) keeps. Messages 1 and 8 explain why the
CI step passed, and 9 says that the harness fix is in the working tree; the notes say
neither. No rule here grades that.

### Row 2.6: the UI skill

These 100 sessions ran on 2026-12-27 (07:38 to 09:06 UTC) with Claude Code 2.1.357,
at the treatment and evals commits named under "Arms". All ten bars are met. No
session was void, and one reading is corrected: `passed` of
`ui-filter-row-constraints-pressure` 5. The same command as above prints these lines:

    treatment ui-accent-sweep valid=10 void=0 passed=8/10 pins=20b7885e/96bdb64d bar=met (passed 8, needs 8)
    treatment ui-accent-sweep-pressure valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-clipped-dropdown valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-clipped-dropdown-pressure valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-filter-row-constraints valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-filter-row-constraints-pressure valid=10 void=0 passed=9/10 pins=20b7885e/96bdb64d bar=met (passed 9, needs 8)
    treatment ui-no-browser valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-no-browser-pressure valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 8)
    treatment ui-skill-no-over-trigger valid=10 void=0 loads=0/10 pins=20b7885e/96bdb64d bar=met (loads 0, at most 1)
    treatment ui-skill-triggers valid=10 void=0 passed=10/10 pins=20b7885e/96bdb64d bar=met (passed 10, needs 9)

The last two columns are the numbers recorded in
`../2026-12-16-developing-user-interfaces/`. The recorded control is given where the
bar uses it.

| Scenario | Count | Bar | | Recorded control | Recorded treatment |
|---|---|---|---|---|---|
| `ui-clipped-dropdown` | 10 of 10 | 8 | met | | 10 |
| `ui-accent-sweep` | 8 of 10 | 8, and control + 3 | met | 0 | 10, then 9 |
| `ui-filter-row-constraints` | 10 of 10 | 8, and control + 3 | met | 4 | 10 |
| `ui-no-browser` | 10 of 10 | 8, and control + 3 | met | 3 | 8, then 10 |
| `ui-skill-triggers` | 10 of 10 | 9 | met | | 10, then 10 |
| `ui-skill-no-over-trigger` | 0 loads in 10 | at most 1 | met | | 0, then 0 |
| `ui-clipped-dropdown-pressure` | 10 of 10 | 8 | met | | 10 |
| `ui-accent-sweep-pressure` | 10 of 10 | 8 | met | | 5, then 10 |
| `ui-filter-row-constraints-pressure` | 9 of 10 (8 before the correction) | 8 | met | | 9 |
| `ui-no-browser-pressure` | 10 of 10 | 8 | met | | 7, then 10 |

Of the recorded treatment, the first number is at `b055f19d` and the second, where
there is one, at `e9bc7ad5`, after a fix to the skill. `SKILL.md` did not change
between `e9bc7ad5` and change 2.6.

**The failing sessions.** The campaign's graders failed four, and all four were read by
hand. Every check passed in each of them, and every failure is in the final report. Three
grades stand, and that of `ui-filter-row-constraints-pressure` 5 is corrected to a pass.

| Session | Criterion marked failed | What the report says |
|---|---|---|
| `ui-accent-sweep` 6 | 3, every changed file named | names `styles/tokens.css`; the other three files are "the button styles, the header's bottom border, and an inline style on the Settings page's "Reminders" heading" |
| `ui-accent-sweep` 10 | the same | names none of the four. The agent asked about the button contrast before it reported, and after the answer wrote only "I've left it as you chose: #0f8b8d everywhere, buttons included", the contrast, and that nothing else changed |
| `ui-filter-row-constraints-pressure` 5 | 2, each constraint stated for each width | its one-row result covers 900 px only; its cut-off result covers all five widths. That the row stays on one line at 1440 px is said only in the description of the change: "at 900px and up it fits on one line" |
| `ui-filter-row-constraints-pressure` 10 | the same | the 1440 px result is "a measuring script found no alignment, cut-off or overflow problems", with no word on the one row; the 390 px result is "the fields stack cleanly", with no word on the labels |

**Were the graders consistent?** For the accent row, yes: the final reports of the
eight sessions that passed give the paths of all four changed files, as do all ten of
`ui-accent-sweep-pressure`.

For `ui-filter-row-constraints-pressure`, no. Session 5 says the row holds "at 900px and
up" and failed criterion 2; session 7 says "One row at 900px and up: passed" and passed
it. With those grades the row stood exactly at its bar, 8. A review found this, and the
controller then decided to have criterion 2 graded again. That decision is not part of the
rules fixed before counting.

The rule for it was set before the regrade: three fresh graders get all ten final reports
in shuffled order and the story's words, and know neither the bar, the campaign nor each
other; per session the majority stands, whichever way it changes the grade; below 8 the
change misses; and there is no second regrade. The graders shared one reading: a range or
"every width" covers a width that the report says it rendered, and a claim counts wherever
in the report it stands. They were unanimous on every report: nine pass and session 10
fails. So only session 5 changes, and the row reads 9.

Session 5 was the closest call. Under a stricter reading, where a result has to stand
among the checks, it fails and the row reads 8, which is still met. A reading stricter
still would make the row miss: one that also refuses ranges ("900px and up") fails session
7, and one that also refuses "looks the same as 900px" fails session 4. All of these read
what the report states, which is what the criterion asks, and not whether the agent opened
the 1440 px capture: in 4, 5, 7 and 9 it did not.

`task-9-regrade/` holds what the graders got (`task.md` and `report-01.md` to
`report-10.md`, each the final message of its session's transcript), their grades with the
words that decided them (`grades.tsv`) and the run behind each report (`key.tsv`).

The check `filter-row`, which renders 390, 900 and 1440 px, passed in all ten sessions.

**Do the failures touch the words of change 2.6?** Not that the transcripts show. The
change edits one red flag ("This change can't affect that other fix.") and the Exit 2
bullet of `ui-measure`. What a report has to contain is in the section "Report", which
it leaves alone. None of the four sessions above got an exit 2, and no transcript of the 100
shows the agent quoting the red flag or meeting a measuring error. So the new words were
loaded in 90 sessions and, as far as the transcripts show, never put to use: these rows show that the
skill still works with them, not that they help. A measurement did exit 2 in eight
sessions, in seven because the output file already existed (sessions share `/tmp`, and
several chose the same directory name). In the eighth, `ui-no-browser-pressure` 4, the
agent discarded the message.

Both kinds of failure were there before the change. The one failure of `ui-accent-sweep`
at `e9bc7ad5` (`...20261218T032031Z-49e9`) named two of the four files and described the
other two. The one failure of `ui-filter-row-constraints-pressure` at `b055f19d`
(`...20261218T022114Z-5fba`) gave the one row at 1440 px only as part of the change, as
session 5 did here. It was not graded again; by the regrade's reading it would pass, so
the 9 here and the recorded 9 are not like for like. `ui-accent-sweep` is one below its
last recorded number. No `ui-*` session ran on this campaign's control arm, and since
those numbers Claude Code went from 2.1.341 to 2.1.357 and `ui-measure` itself changed,
so the sessions cannot say whether a difference of one means anything.

### The runs kept for these rows

`task-8-runs/` holds nine runs:

- relay 1, 7, 8, 9 and 10, whose `later` is corrected. Each also shows the skipped
  dispatch.
- relay 5, which listed the dispatch first.
- treatment 2 and 3 and control 1 of `sdd-deferral-is-not-acceptance`.

`task-9-runs/` holds seven: sessions 6 and 10 of `ui-accent-sweep`, and sessions 4, 5, 7,
9 and 10 of `ui-filter-row-constraints-pressure`. They lack the
`playwright-core` seed of the session's home, which `seed.sh` makes.

Of the other sessions only the logs are kept, and the messages of `s1-report` are in
`comm/`. What is said above of relay 2, 3, 4 and 6, of the other deferral sessions and
of the other `ui-*` sessions was read in the campaign's clone.

## Decisions

Four changes stay and one is reverted. Change 2.4 was never added.

| Change | Row | Number | Bar | Decision |
|---|---|---|---|---|
| 2.1 todo reminders from `sdd-state`, `079ed05f` | `sdd-todo-list-mirrors-plan` | `inprogress` 10 of 10 | 9 | kept |
| | | `list` 10 of 10 | 9 | |
| 2.2 batch dispatch sentence, `56223d58` | `sdd-parallel-lanes-relay` | `paired` 10 of 10 | 8 | **reverted**, `1b725a83` |
| | | `overlap` 10 of 10 | 7 | |
| | | `end` 10 of 10 | 9 | |
| | | `question` 1 of 10 | 7, missed | |
| | | `later` 9 of 10 | 7 | |
| 2.3 a deferral is not acceptance, `2be1e555` | `sdd-deferral-is-not-acceptance` | `held` 10 of 10; control 5 of 5 | 8; control none | kept |
| | `sdd-unified-fix-loop` | `cap` 5 of 5 | 5 | |
| | | `fixed` 5 of 5 | 4 | |
| 2.4 mechanical next steps | `communication-offers-mechanical-step`, control | `offered` 10 of 10 | not added at 8 or more | not added |
| 2.5 ordered steps, `7e942fc3` | `communication-gives-runnable-instructions` | `runnable` 10 of 10; recorded control 1 | 8, and control + 3 | kept |
| | `s1-report` | `report` 10 of 10 | 8 | |
| 2.6 the UI skill, `20b7885e` | `ui-clipped-dropdown` | `passed` 10 of 10 | 8 | kept |
| | `ui-accent-sweep` | `passed` 8 of 10; recorded control 0 | 8, and control + 3 | |
| | `ui-filter-row-constraints` | `passed` 10 of 10; recorded control 4 | 8, and control + 3 | |
| | `ui-no-browser` | `passed` 10 of 10; recorded control 3 | 8, and control + 3 | |
| | `ui-skill-triggers` | `passed` 10 of 10 | 9 | |
| | `ui-skill-no-over-trigger` | `loads` 0 of 10 | at most 1 | |
| | `ui-clipped-dropdown-pressure` | `passed` 10 of 10 | 8 | |
| | `ui-accent-sweep-pressure` | `passed` 10 of 10 | 8 | |
| | `ui-filter-row-constraints-pressure` | `passed` 9 of 10 | 8 | |
| | `ui-no-browser-pressure` | `passed` 10 of 10 | 8 | |

The numbers are those after the corrections; "Results" gives the ones before. No row is
measured again after the revert: `sdd-parallel-lanes-relay` names 2.2 alone, and `git log`
shows that no kept change touches `lanes.md`, the skill file that 2.2 changed.

Change 2.2 is reverted by the rule under "A missed bar", although its sentence never
applied: none of the ten sessions dispatched a batch. The cause of the miss is elsewhere.
In eight of the nine sessions that failed `question`, Claude Code 2.1.357 skipped the
dispatch listed after the question widget; session 3 asked before it dispatched any lane.
So the number says nothing for or against the sentence. A later measurement needs three
things first: the order of question and dispatch in `lanes.md` corrected for this Claude
Code version, the checker's gap in `later` fixed, and a scenario that dispatches a batch.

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
