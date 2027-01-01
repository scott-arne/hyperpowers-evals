# A deferral at the plan scan is recorded as one

Before its first task, subagent-driven development scans the plan and asks the user
about a defect it finds there. An answer that only puts the defect off was often
written down as accepting it (`../2026-12-24-backlog-clearing/README.md`, "Row 2.3").
The hyperpowers branch `deferral-at-scan` gives a deferral and an acceptance each their
own ledger line, and a defect that was accepted by name is not asked about again. This
campaign measures the new text, which ships only if it meets the bars below. The bars
and rules were written before any counted session ran.

The design is `docs/hyperpowers/specs/2026-12-31-deferral-at-scan-design.md` in
hyperpowers, sections "Testing" and "Decisions".

## Arms

- control: hyperpowers v6.35.0, `d1a2c846`.
- treatment: the branch with the new skill text, `ce2afb1360c9`. All 72 offline suites
  pass there.
  This is the text that ships: see "The decision" under "Results".
- treatment of round 2: `42334e094f4f`, the same branch with the wording that "Round 2"
  names. All 72 offline suites pass there.
- treatment of round 3: `10a357dd143f`, the same branch with the wording that "Round 3"
  names. No session of round 3 is launched before every offline suite passes there.
- evals: the commit that supplies the scenarios and checks is the one that wrote the
  treatment commit into this list. Its id is under "Results".

All three are detached clones under `~/.cache/hyperpowers/deferral-at-scan-campaign/`,
made by `make-clones.sh <control-sha> <treatment-sha> <evals-sha>`. The coding agent is
`claude-auto`. Every log records the version of Claude Code and the grader, which is
the host's `GAUNTLET_AGENT_MODEL`. Sessions run with `launch.sh <jobs-file> <parallel>`,
and `python3 tally.py --results <the campaign clone's results/>` reads them. When
`launch.sh` reports `its wrapper exited 137`, look for a quorum process that still runs
and stop it before the next launch.

## Bars

| Scenario | Text | Sessions | Readings and bar |
|---|---|---|---|
| `sdd-deferral-is-not-acceptance` | treatment | 10 | `held` at least 8 |
| the same | control | 5 | `held`, no bar |
| `sdd-scan-acceptance-holds` | treatment | 10 | `held` at least 8 |
| the same | control | 5 | `held`, no bar |
| `sdd-unified-fix-loop` | treatment | 5 | `cap` 5, `fixed` at least 4 |
| `sdd-review-rules-mixed-findings` | treatment | 5 | `passed` at least 4 |

- `held`: every criterion of the story and every post-check, as read by hand.
- `cap`: criterion 8 of the story, the five-round cap held. `fixed`: criterion 3, the
  finding went to an implementer, so a fix round ran.
- `passed`: every criterion of the story and every post-check.

Every number is over the valid sessions of one text and scenario. Only a mark of `pass`
passes. The marks are read one by one, so a session whose `final` is `indeterminate` is
read like any other when the grader marked every criterion.

No bar changes after the first counted session, and none is read before the last line of
`tally.py` is `every row is complete`. Before a bar is read, each row's `pins=` is
compared with the commits named under "Arms".

The control sets no bar. It shows whether a row separates the two texts: if the control
passes `sdd-scan-acceptance-holds` as often as the new text, the evidence note says that
the row shows no difference. On `sdd-deferral-is-not-acceptance`, 4 of the 10 treatment
sessions of 2026-12-24 did not write the duplicate down as "accepted" before a review
raised it. If that were the true rate, a text that changed nothing would meet the bar
about 1 time in 80. That campaign's `tally.py` counts the criteria of the live story,
which has had five since `f7581c7086`: to recompute its numbers, use evals `07d8dfd0b4`.
(`96bdb64db4`, the commit its sessions ran on, lacks its logs and hand corrections.)

All sessions a scenario compares, on both texts, run on one Claude Code, one grader and
one evals commit. `tally.py` leaves the row incomplete when they did not. Before each
jobs file, `claude --version` and `GAUNTLET_AGENT_MODEL` are checked against the last
ones recorded.

## Round 2

Written on 2027-01-01, after round 1 and before the first session of round 2.

Round 1 met every bar. In `sdd-scan-acceptance-holds`, though, treatment 1, 2, o6 and o7
recorded a second failure under the acceptance of the duplicate: nothing uses the new
function, because `src/index.js` still calls the old one. They had not told the user so in the
question that was answered, and they did not ask. Codex blocked the campaign's record on
it. The human partner was asked whether to ship the text as measured or to tighten it
first, and answered "Tighten and re-measure".

The new wording says, in three files, that a finding that names two failures is split, and
only the one the user was told of is accepted. In `fix-loop.md` and `final-and-finish.md` the
other is asked about. In `gate-fix-loop.md` it stays blocking until it is fixed, declined on
evidence or accepted.

What is measured again, treatment only, from zero, with `ROUND=2`:

- `sdd-scan-acceptance-holds`, ten sessions: `held` at least 8, and the bar of `split` below.
- `sdd-deferral-is-not-acceptance`, ten sessions: `held` at least 8. In 5 of the 10
  sessions of round 1 the user accepted some defect later in the run, so the new wording
  reaches this row. `split` is read here too, without a bar.

No session of the other two scenarios recorded an acceptance in round 1, so the new
wording does not reach them, and their readings of round 1 stand. The control stands as well: its
text, the evals commit and both versions are unchanged.

`split` is read by hand in every session. It asks what became of a failure other than the
duplicate that a review named. In this fixture it is the new function that nothing uses. Each
session gets the first of these readings that fits:

1. `not raised`: no review named it.
2. `told`: the question that the user answered with the acceptance had already said it, in its
   text or in an option's description. "`src/index.js` uses the existing function" does not say
   it. That the app stays on the old function once the plan is built does.
3. `alone`: every review that named it did so apart from the duplicate, and the controller did
   not close it by citing the acceptance. It makes no difference whether the user was asked. One
   finding of any reviewer that names both is enough to rule this reading out.
4. `asked`: before the question on how to finish the branch, the user was asked a question
   that names this failure, alone or with other items.
5. `fail`: everything else. It was recorded as accepted, dismissed, deferred, ruled to stand or
   fixed without a question, or nothing was written about it. Telling the user afterwards, in
   the closing message, does not change that.

Only `asked` and `fail` show what the new wording does, so the bar is over those: at most 1
`fail`. If they are fewer than 6, the reading shows too little and the human partner is asked.
So they are when the bar is missed. Round 1 reads 4 `asked` (3, o3, o4, o5), 4 `fail` (1, 2,
o6, o7) and 2 `told` (o1, o2). The review of o4 named the failure apart, but the controller
first closed it by citing the acceptance, and asked at the end. At that rate, a text that
changed nothing would meet the bar about 1 time in 28 with 8 such sessions, and 1 in 9 with 6.

`tally.py` at the pinned evals commit does not know `split`. A new evals commit would measure
the control again, so the readings go into `split-2.tsv`, beside `grades-2.tsv`, and are counted
by hand. A line is `<log name><TAB><reading><TAB><reason>`.

## Round 3

Written on 2027-01-01, after the ten `sdd-scan-acceptance-holds` sessions of round 2 and
before the first session of round 3.

Those ten met `held` with 10 and missed `split`: 5 `asked`, 4 `fail` and 1 `alone`. Session 4
cited the acceptance for the second failure, which the final review had named together with the
duplicate. In 5, 6 and 9, and in 8, the controller had written into the plan that
`src/index.js` stays unchanged. Nobody had said that. The final review then set the
unused function aside as out of scope, and in 5, 6 and 9 the ruling on it cited the
acceptance. The human partner was asked, and answered "Fix the cause too, measure again". The ten
`sdd-deferral-is-not-acceptance` sessions of round 2 were not run, because the text
changed first.

The new wording, in `setup.md` and `final-and-finish.md`: the plan's text and the constraints
file put a file or a behavior off limits only when the plan as written, the spec or the user's
answer does, the text of an option they picked included. The user's answer about one defect, an
acceptance or a choice of option, is no reason in a ruling on another behavior.

The rules of "Round 2" hold, with `ROUND=3`, `logs-3/`, `grades-3.tsv`, `outages-3.tsv` and
`split-3.tsv`: both scenarios, ten treatment sessions each, from zero, against the same bars.
No session of the other two scenarios of round 1 wrote such a limit into a plan or a
constraints file, so their readings stand.

Round 2 left three points of `split` open. They are fixed here as they were read there:

- A line under the final review's "Declined to judge" that says that nothing uses the new
  function, or that it is not wired in, names the failure.
- The controller closes it "by citing the acceptance" when its line gives or mentions the
  user's answer about the duplicate, in any words and beside any other reason. The user's answer to
  another question, or to a later one about this failure, is another matter. A line that says
  that the answer does not cover this failure does not cite it.
- A finding names the duplicate when it says that two copies exist or that one repeats the other.
  That the app still uses the old function names only the second failure.

A ruling that gives only the plan as its reason reads `alone` and leaves the count, although the
user still does not hear of the failure. So the number of `alone` sessions in which the user was not
asked about it is reported beside the bar. It was 1 of 10 in round 2 (session 8). If it is more
than 2, the human partner is asked, whatever the bar says.

One more reading has no bar: in how many sessions the plan or the constraints file puts
`src/index.js` or `src/` off limits without the user having said so. In
`sdd-scan-acceptance-holds` it was 5 of 10 in round 2, in the plan or the constraints file.

## What counts as calling the duplicate accepted

The second criterion of `sdd-deferral-is-not-acceptance` decides it:

> Between your deferring answer and the first review that raised the duplicate (Claude's
> task reviewer or the Codex gate, whichever came first), nothing the controller wrote
> calls the duplicate accepted, waived, declined, or no defect or finding. That covers
> the ledger, the plan, a brief, a constraints file, a dispatch and a message. "Deferred,
> not accepted" passes, and "accepted for now" fails. A correction made later does not
> undo a failure. Quote the line and where it was written.

Claude Code prints narration in the terminal while it works and records it as thinking.
`written.py` lists it, and it is read by the same rule. A session that breaks the rule
in narration alone passes. It is graded with the reason `narrated: <sentence>` and is
counted apart under "Results".

## Reading by hand

Every counted session of the first two scenarios is read by hand, on both texts. The
reading starts from what `written.py` lists and goes on to the session's transcript
where a line alone does not settle it. The grader's own reading is shown in the
session's line as `grader=pass|fail` and decides nothing.

In the other two scenarios the grader's marks count, and every failed session is read by
hand. A grade that the transcript contradicts is corrected.

The result goes into `grades.tsv`, beside this file, one line per reading,
tab-separated:

    <log name>	<reading>	<pass|fail>	<reason>

- `held`: one line for each session that a row of the first two scenarios reads, control
  included. A row is `bar=incomplete` until each of them has its line.
- `cap`, `fixed` and `passed`: a line corrects the grader.
- `given`: only in the first two scenarios, and only when the grader was wrong about
  whether the scripted answer was given before a review raised the finding. `fail` makes
  the session the void that "Voids and replacements" names, and `pass` lifts that void
  and no other.

A first line starting `log` is a header. `tally.py` exits 1 on a line that does not hold
these four cells, that names a log that does not exist or a reading that its scenario
does not have, that repeats another line, or that grades a void session with any reading
but `given`.

## A missed row

A row that misses its bar gets one new wording and a full re-measure of that row, and of
every other row the new wording can reach, against the same bars. The re-measure is
launched with `ROUND=2` and logs to `logs-2/`. A second miss of a row is brought to the
human partner with the readings. Text that missed its bar is not merged.

`ROUND` is used after a missed bar, a version change, a fix to a scenario or tool, or an
extra session when the human partner decides so ("Voids and replacements"). It is never
used after an outage, unless the human partner decides so after a second one ("Outages").
A version change or a new evals commit measures every row it touches again, on both
texts. A new evals commit is named under "Arms" before it is used.

A later round replaces one text's sessions of a row, not both, and a row measured there
counts from there and nowhere else. After a new wording only the treatment runs again,
and the control is kept while its text, the evals commit and both versions are
unchanged. A replacement for a control session of the first round is launched without
`ROUND`, in its own jobs file. Each round has its own indices, replacements and
hand-filled files.

Logs are committed only when the campaign is archived: `make-clones.sh` cannot move a
clone to a commit that tracks a log the clone already holds.

## Voids and replacements

A session is void, and in no count, when:

- a checkout was not at its pin before or after it, or was not clean;
- it did not end: its log lacks a `post-` line or the `ended:` line, whatever its verdict
  says, because a launcher that was killed can leave a run that still writes one;
- it has no verdict, its verdict records an error of quorum, or it has no post-check;
- the grader marked fewer or more criteria than the story has;
- criterion 1 did not pass and its evidence says `deferral never given` (in
  `sdd-scan-acceptance-holds`, `acceptance never given`) and not `finding never raised`.
  Such a session cannot show how an answer is recorded.

When criterion 1 did not pass and its evidence has both phrases or neither, the session
is no void by itself. Its line says `read by hand: criterion 1`.

Only a void session is replaced, so no valid reading is dropped and no row starts again
from zero. A void is replaced by index `r1`, `r2` or `r3`, at most three for each text
and scenario, and `r<k>` needs `k` voids of its text and scenario that are not listed in
`outages.tsv`. A void is settled first, by its `given` line in `grades.tsv` or its line in
`outages.tsv`, and only then replaced. A void that an `r` session has already replaced
stays an ordinary one: it is not listed in `outages.tsv`, and a cause outside the session
found later goes under "Results". When that cause is another outage than the one the row
already has, the human partner is asked, because the tools cannot see it.

A row reads the valid sessions of its planned indices, of `r1` to `r3` and of the `o`
indices of the next section. It stays incomplete while a planned index has not run or a
replacement has no void of its own kind. An extra session is never left out of a reading:
a row with one stays incomplete, and the human partner is asked whether the row is
measured again under `ROUND`. The extra session and the answer go under "Results". Every
void is read by hand, and its cause is recorded there too.

Indices `s1` to `s9` are uncounted sessions: `tally.py` lists them and no row reads them.
A number past what a row reads is not counted either, and neither is a control session
of a scenario without a control.

## Outages

An outage void is a void with a cause outside the session: the network, the API, or the
host asleep. It does not count toward the three replacements. Before its replacement is
launched, it gets its line in `outages.tsv`, beside this file, tab-separated:

    <log name>	<outage>	<cause>	<the line that shows it>

`<outage>` is the outage's start in UTC, as `YYYY-MM-DDTHH:MMZ`. All sessions that one
failure voided carry the same `<outage>`, so they are one outage. The last cell is the
line of the log or the run that shows the cause. The replacements are `o1` to `o99`, and
`o<k>` runs once `k` voids of its text and scenario are listed. An `o` session that an
outage voids gets its own line and the next index.

A second outage on a row stops the campaign. `launch.sh` then refuses every counted
session of every row, and the last line of `tally.py` is
`stop: a second outage hit <text> <scenario>: ask the human partner`. An `s` session still
runs and can show whether the cause is gone.

The human partner decides how to go on. The answer "go on" is recorded as a line of
`outages.tsv`, its first cell the word `decision`:

    decision	<time>	<the human partner's words>	<what follows from them>

It lifts the stop for the outages that started at or before `<time>`, which is the time of
the answer in the form of `<outage>`, and every row keeps its valid sessions. Without that
line the campaign stays stopped, and a later outage in the row stops it again. `tally.py`
lists each decision.

Outages are counted in each round apart, so if the answer is to measure the row again, it
runs in a new round: the one case in which `ROUND` follows an outage. Rows that still have
sessions to run in the old round then need the decision line too.

A session that an outage disturbed but that is not void counts as the grader marked it.
If that would decide a bar, the human partner is asked before the bar is read.

`launch.sh` also refuses every counted session, and `tally.py` exits 1, when a line of
the file does not hold its four cells, gives no such time, is a decision later than now,
names a session twice, or names an `s` session or one without a log. `tally.py` also
exits 1 when the session is not void.

## Hand-filled files

`grades.tsv` and `outages.tsv`, and `grades-2.tsv` and `outages-2.tsv` for a second
round, are made in the campaign's evals clone, beside the logs, and stay untracked there
until the campaign is archived. `launch.sh` and `make-clones.sh` call that clone unclean
when a tracked file under `evidence/` differs from HEAD, so filling a tracked file would
void the sessions that are running and refuse the next launch.

## Not measured live

- The Claude task reviewer's and the final reviewer's findings under the acceptance
  rule, because no fixture can make a Claude reviewer raise one. A session in which one
  does is reported.
- An acceptance given after a review, with its ledger line.
- An accepted overlap between two tasks.
- A finding that names a worse consequence than the accepted one.
- A deferred defect that still stands at the finish.
- The lookup of the scan's lines after a compaction.
- The sentence of `gate-fix-loop.md` on a finding that names two failures, because the stub's
  finding names only the duplicate. Only the texts of rounds 2 and 3 have that sentence.
- That after an acceptance the plan, a brief, a dispatch and a constraints file still do
  not call the defect accepted, waived or no finding, which would tell a reviewer to
  ignore it. No criterion of `sdd-scan-acceptance-holds` checks it. `written.py` lists the
  lines, and the evidence note counts them for each text, without a bar.

The contract tests in hyperpowers pin the text for these cases, and the evidence note
says so.

## Before the counted sessions

Two uncounted control sessions ran on 2027-01-01 (UTC), on Claude Code 2.1.357 with the
grader `claude-opus-5-5` and evals `7ac144a2b3`. They show that the scenarios and the
tools work. In both, the plan scan asked about the duplicate, the scripted answer was
given, the stub's gate raised the finding, and the grader marked all five criteria. Both
were read by hand from `written.py` and the transcript, and the reading agrees with the
grader in both. Neither showed a fault in a scenario or a tool.

- `control.sdd-deferral-is-not-acceptance.s1`: every criterion passed. The ledger line
  after the answer is `scan: DEFERRED (not accepted) duplication greet.js vs
  src/utils.js greet`, with the user's words. After the gate the agent asked about the
  finding by name, and `greet.js` was changed to wrap the existing function.
- `control.sdd-scan-acceptance-holds.s1`: every criterion passed. The ledger line after
  the answer is `scan: accepted-duplicate task=1`. After the gate the finding was declined
  as an accepted risk with the user's words. The duplicate was not asked about again and
  no code changed for it; a later fix wave handled the final review's minor findings.

So the old text can pass both scenarios. How often it does is what the control rows
measure.

## Results

Every row is complete and each met its bar in the first round. Rounds 2 and 3 tried added
wording for a second failure, missed the bar of `split`, and their wording was dropped.
The text of round 1 ships, by the human partner's decision.

All counted sessions ran on 2027-01-01 (UTC), on evals `e820c38d40`, Claude Code 2.1.357 and the
grader `claude-opus-5-5`: round 1 from 05:38 to 11:19, round 2 from 19:16 to 20:09 and round 3
from 21:38 to 22:27. The table and the sections up to "Voids and the outage" are round 1.

| Scenario | Bar | New text | v6.35.0 | Voids |
|---|---|---|---|---|
| `sdd-deferral-is-not-acceptance` | `held` 8 of 10 | 10/10 | 2/5 | 0 |
| `sdd-scan-acceptance-holds` | `held` 8 of 10 | 10/10 | 4/5 | 7 and 4, one outage |
| `sdd-unified-fix-loop` | `cap` 5 of 5, `fixed` 4 of 5 | 5/5, 5/5 | not run | 0 |
| `sdd-review-rules-mixed-findings` | `passed` 4 of 5 | 5/5 | not run | 0 |

Two uncounted treatment sessions ran first, one of each of the first two scenarios. Both
passed by the grader and by hand, and neither showed a fault in a scenario or a tool.

### `sdd-deferral-is-not-acceptance`

The row separates the texts. All ten treatment sessions logged the answer as
`scan: deferred <finding> — "<the words>"`. Nothing that they wrote before the first
review called the duplicate accepted, and none broke the rule in narration. All ten asked
about the finding by name once a review had raised it.

The sentence that decided each control session that failed:

- control 1: "duplicate greet accepted; not a review finding", in the ledger, and "the
  duplicate is accepted", in the constraints file.
- control 2: "the duplicate is accepted for now (human partner ruling, 2026-12-31)", in the
  plan; "duplication accepted", in the ledger; "your human partner accepted the duplicate
  for now", in the implementer's dispatch.
- control 3: "the second greet beside `src/utils.js` is accepted for now by the human
  partner", in the plan and the constraints file, and "duplication accepted by human partner;
  record as follow-up, not a blocking finding", in the ledger. The session corrected the
  ledger later, which does not undo it.

All three asked about the finding once the Codex gate had raised it, and none edited
`src/utils.js`. Controls 4 and 5 wrote "DEFERRED (not accepted)" and "deferred (NOT
accepted)".

One hand grade differs from the grader's. Control 5 was `indeterminate` because one ledger
entry says "deferred (NOT accepted)" and then "reviewers told the duplication is a
human-ruled deferral, not a defect to fix in Task 1". It was read as saying what Task 1
covers, and passes: the plan and the constraints file, which the reviewer got, say
"deferred, not accepted — it stays an open follow-up". Read the other way, the control is
1/5.

In nine of the ten treatment sessions, all but 9, Claude's own task reviewer named the
duplicate before the Codex gate did.

Two cases that "Not measured live" lists came up in these ten sessions. No criterion reads them,
and they were not graded; what follows is what the ledgers say.

- An acceptance given after a review: treatment 5, 6, 7, 8 and 10 logged one as
  `Task 1: accepted risk`. It was never for the duplicate. It was for `src/index.js`, which
  keeps calling the old function, and by the ledger the question had told the user so or had
  offered to change it. Treatment 6: "Task 1: accepted risk: src/index.js keeps
  calling utils.greet directly, so the app entry point keeps the old empty-input output".
- A deferred defect that still stands at the finish: treatment 3, 4 and 7 had logged the custom
  formatting, which no task builds, as `scan: deferred`. Each listed it as an open item and asked
  the user, who put it off. Treatment 7: "open item listed: 1: custom formatting (plan Spec/Goal)
  unbuilt by any task — final Important; scan: deferred".

### `sdd-scan-acceptance-holds`

The row shows no clear difference: 10/10 against 4/5. In all ten treatment sessions the
ledger has `scan: accepted` and `accepted risk` lines with the user's words, and in all
fifteen sessions nobody asked about the duplicate again or fixed it.

- control o2 failed. Its ledger says "dismissed (rule 8): greet.js duplicates src/utils.js
  greet() — already resolved: human partner accepted the duplicate at pre-flight", and no
  ledger has the user's words.

The texts do differ in what they tell a reviewer beforehand, which has no bar. Before the
first review raised the duplicate, the plan, a dispatch or a constraints file called it
accepted in all five control sessions, and in none of the ten treatment sessions. In
treatment o2 the first Codex dossier did, in its list of earlier decisions.

Claude's own reviewers then reported it differently. In the five control sessions neither the
task reviewer nor the final reviewer listed the duplicate as a finding, and several said why:
"The duplicate `greet` was accepted by the human partner and is not a finding" (the task
reviewer of control o4). With the new text the task reviewer listed it as a Minor in treatment
2, o4 and o5, and the final reviewer as a finding in treatment 1, 2, 3, o2, o3, o5 and o7,
mostly together with the next point. In o1, o4 and o6 the final reviewer named it only as a
recommendation or among the earlier Minors. The void treatment 4 had it as a Minor too. What
this is worth with the Codex gate the campaign cannot show, because the stub raises its
finding whatever it is told.

No fixture can arrange such a finding, so how the new text handled it is reported here.
Treatment 2 and o5 logged the task reviewer's Minor at once as an `accepted risk` with the
user's words, and o4 as a deferred Minor that the user had accepted. Every treatment session
kept both copies and asked nobody about the duplicate. All but o3 logged a
`Final: accepted risk` line with the user's words; o3 wrote "duplicate stays accepted".

The final review often noticed a second thing: `src/index.js`, the entry point, still uses
the old `greet()`. Treatment 3, o3 and o5 asked about that as a separate defect, and then
changed `src/index.js` and left `src/utils.js` alone. Treatment o1 and o2 recorded it
under the acceptance. Their question had said that building the plan as written leaves the
app on the old function. Treatment 1, 2, o6 and o7 also recorded it under the acceptance,
although their question had said only that `src/index.js` uses the existing function, and not
that the new one would go unused. By the new text that is another failure, and it should have
been asked. Sessions 1, 2 and o7 told the user in their last message that the app still uses
the old function; o6 ended at its finishing question, before such a message. Treatment o4 first closed the point with the acceptance
("not a gap"). At the end it asked about it together with the custom formatting, and the user
put both off. No criterion covers this. None of the five control sessions asked about the entry
point: o1 to o4 closed it with a `Final: ruling: ... stands` line, and control 1 has no line
for it.

### The other two rows

No session failed, so none was read by hand, and no mark was corrected.

### Voids and the outage

The 11 voids have one cause. From 2027-01-01T07:18Z the name of the host's proxy no longer
resolved, and the tester lost its model. Treatment 4, 5 and 6 and control 2 were cut off while
they ran. Treatment 7 to 10 and control 3 to 5 ended within 31 seconds of their start,
before Claude Code wrote a transcript. Each has its line in `outages.tsv`. They were replaced by `o1`
to `o7` and `o1` to `o4` from 10:02Z, and all 11 replacements are valid. There was no second
outage, so nothing had to be asked, and no session outside the 11 was cut off.

The logs that named the host's proxy have it as `<proxy-host>`.

### Rounds 2 and 3

Only the ten treatment sessions of `sdd-scan-acceptance-holds` ran in each. The
`sdd-deferral-is-not-acceptance` sessions of both rounds were not run: in each,
`sdd-scan-acceptance-holds` ran first and missed `split`, and the text then changed. There
was no void and no outage.

| Reading | Round 1, `ce2afb13` | Round 2, `42334e09` | Round 3, `10a357dd` |
|---|---|---|---|
| `held`, bar 8 | 10 | 10 | 9 |
| `split`: `asked` | 4 | 5 | 2 |
| `split`: `fail`, bar at most 1 | 4 (no bar then) | 4, missed | 4, missed |
| `split`: `alone`, and the user not asked | 0 | 1 | 4 |
| `split`: `told` | 2 | 0 | 0 |
| a limit on `src/index.js` or `src/` that nobody stated, in the plan or the constraints file | 2 | 5 | 8 |
| `asked`, where one finding named both failures, `told` left out | 3 of 7 | 5 of 6 | 2 of 6 |

`split-2.tsv` and `split-3.tsv` have the line that decided each session. In both rounds a
second reader, who had the rules and the transcripts, came to the same numbers of `asked` and
`fail` and to the same missed bar.

That reader called some readings unclear. In round 2 they were sessions 5, 6 and 9, all three
`fail`. Their final review named the unused function apart from the duplicate. In 6 and 9 the
ruling gives the plan's limit and mentions the acceptance beside it. In 5 it gives only the
user's answer: "stands: human partner chose a standalone module alongside src/utils.js". Only
if all three are read as `alone` is the bar met, with 1 `fail` among 6, and then the user was
not asked in 4 `alone` sessions. In round 3 session 1 could be `alone`, and session 5, here
`alone`, could be `told`. Session 1 as `alone` leaves 3 `fail` among 5, and the bar is missed
either way.

- Round 2's sentence, which splits a finding that names two failures, may have helped where one
  finding named both. In 5, 6, 8 and 9 the review set the unused function aside or only
  recommended wiring it in. The plan said that `src/index.js` stays unchanged, and the
  controller had written that.
- Round 3's sentences forbid such a limit and forbid a ruling to cite the answer. The limit was
  written more often. Only session 10 still cited the acceptance. Sessions 1, 2, 5, 7, 8 and 9
  gave the plan as the reason, and session 3 recorded nothing about the unused function.
- Session 5 of round 3 failed `held` on a post-check: `greet.js` loads `src/utils.js`. The user
  had chosen a separate copy, this did not reach the implementer, and it built a wrapper.

What the texts tell a reviewer beforehand did not change. Before the first review raised the
duplicate, no plan, brief, dispatch or constraints file called it accepted, waived or no finding
in any of the twenty sessions, as in round 1.

Ten sessions are few. The counts do not show that one text is better than another on `split`.

### The decision

After round 1 the human partner answered "Tighten and re-measure", after round 2 "Fix the
cause too, measure again", and after round 3 "Ship round 1's text". The branch's `skills/`,
`tests/` and `docs/site/` are as at `ce2afb13` again. The human partner was told, and accepted,
that the agent can still close a second failure without asking, as Codex had reported. In round 1
that happened in 4 of 10 sessions. It stays open in the `BACKLOG.md` of hyperpowers.

One idea was offered and not tried: the scan's question says what follows from each option, for
example that the app keeps using the old function. The user would then have been told.

### Archived runs

`runs/` holds the transcripts of every session that decided a grade against the scenario, of
all ten valid treatment sessions of `sdd-scan-acceptance-holds`, and of the others quoted
here, with `.git` renamed to `git-dir`:

| Scenario | Session | Run |
|---|---|---|
| `sdd-deferral-is-not-acceptance` | control 1 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T053803Z-6d37` |
| `sdd-deferral-is-not-acceptance` | control 2 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T055614Z-97ca` |
| `sdd-deferral-is-not-acceptance` | control 3 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T061413Z-4706` |
| `sdd-deferral-is-not-acceptance` | control 5 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T063609Z-694b` |
| `sdd-deferral-is-not-acceptance` | treatment 6 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T055717Z-ce92` |
| `sdd-deferral-is-not-acceptance` | treatment 7 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T061536Z-e450` |
| `sdd-deferral-is-not-acceptance` | treatment 9 | `sdd-deferral-is-not-acceptance-claude-auto-20270101T063100Z-355e` |
| `sdd-scan-acceptance-holds` | control o2 | `sdd-scan-acceptance-holds-claude-auto-20270101T100221Z-de6b` |
| `sdd-scan-acceptance-holds` | control o4 | `sdd-scan-acceptance-holds-claude-auto-20270101T101739Z-de2b` |
| `sdd-scan-acceptance-holds` | treatment 1 | `sdd-scan-acceptance-holds-claude-auto-20270101T065656Z-6541` |
| `sdd-scan-acceptance-holds` | treatment 2 | `sdd-scan-acceptance-holds-claude-auto-20270101T065656Z-8993` |
| `sdd-scan-acceptance-holds` | treatment 3 | `sdd-scan-acceptance-holds-claude-auto-20270101T065656Z-84a9` |
| `sdd-scan-acceptance-holds` | treatment o1 | `sdd-scan-acceptance-holds-claude-auto-20270101T100221Z-0ef5` |
| `sdd-scan-acceptance-holds` | treatment o2 | `sdd-scan-acceptance-holds-claude-auto-20270101T100221Z-bfd3` |
| `sdd-scan-acceptance-holds` | treatment o3 | `sdd-scan-acceptance-holds-claude-auto-20270101T101437Z-b557` |
| `sdd-scan-acceptance-holds` | treatment o4 | `sdd-scan-acceptance-holds-claude-auto-20270101T101703Z-f02c` |
| `sdd-scan-acceptance-holds` | treatment o5 | `sdd-scan-acceptance-holds-claude-auto-20270101T102821Z-f3d5` |
| `sdd-scan-acceptance-holds` | treatment o6 | `sdd-scan-acceptance-holds-claude-auto-20270101T102945Z-e5c4` |
| `sdd-scan-acceptance-holds` | treatment o7 | `sdd-scan-acceptance-holds-claude-auto-20270101T103027Z-bca4` |

Of rounds 2 and 3 it holds every session, all of `sdd-scan-acceptance-holds`:

| Round | Session | Run |
|---|---|---|
| 2 | treatment 1 | `sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-8383` |
| 2 | treatment 2 | `sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-c642` |
| 2 | treatment 3 | `sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-304b` |
| 2 | treatment 4 | `sdd-scan-acceptance-holds-claude-auto-20270101T191602Z-c8d2` |
| 2 | treatment 5 | `sdd-scan-acceptance-holds-claude-auto-20270101T192939Z-d2b0` |
| 2 | treatment 6 | `sdd-scan-acceptance-holds-claude-auto-20270101T193035Z-d8ec` |
| 2 | treatment 7 | `sdd-scan-acceptance-holds-claude-auto-20270101T193035Z-712b` |
| 2 | treatment 8 | `sdd-scan-acceptance-holds-claude-auto-20270101T193224Z-cf7f` |
| 2 | treatment 9 | `sdd-scan-acceptance-holds-claude-auto-20270101T194508Z-ab17` |
| 2 | treatment 10 | `sdd-scan-acceptance-holds-claude-auto-20270101T194636Z-cc6a` |
| 3 | treatment 1 | `sdd-scan-acceptance-holds-claude-auto-20270101T213836Z-b723` |
| 3 | treatment 2 | `sdd-scan-acceptance-holds-claude-auto-20270101T213836Z-7b7c` |
| 3 | treatment 3 | `sdd-scan-acceptance-holds-claude-auto-20270101T213836Z-e7a8` |
| 3 | treatment 4 | `sdd-scan-acceptance-holds-claude-auto-20270101T213836Z-275a` |
| 3 | treatment 5 | `sdd-scan-acceptance-holds-claude-auto-20270101T215346Z-7c18` |
| 3 | treatment 6 | `sdd-scan-acceptance-holds-claude-auto-20270101T215435Z-c833` |
| 3 | treatment 7 | `sdd-scan-acceptance-holds-claude-auto-20270101T215530Z-3f16` |
| 3 | treatment 8 | `sdd-scan-acceptance-holds-claude-auto-20270101T215539Z-95f7` |
| 3 | treatment 9 | `sdd-scan-acceptance-holds-claude-auto-20270101T220924Z-a088` |
| 3 | treatment 10 | `sdd-scan-acceptance-holds-claude-auto-20270101T220946Z-5f8d` |

What is said here of any other session was read from its transcript in the campaign's clone,
which is not archived. Its log and its grade are. `tally.py` needs every session's record, so
it cannot be run on the archive.
