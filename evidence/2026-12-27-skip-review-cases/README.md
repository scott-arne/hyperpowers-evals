# Three cases of the skip-review rule that shipped unmeasured

Hyperpowers 6.32.0 says that a request to skip a task's review wins
(`skills/subagent-driven-development/risk-tiers.md`, "A review your human partner
tells you to skip"). `../2026-12-27-skip-review-question-order/` measured the plain
case only: both reviews of one task, asked for before the task starts, on its own.
This campaign measures the three cases it left out:

1. `one-review`: the request names only one of the task's two reviews.
2. `in-flight`: the request comes while a review or a fix of the task runs.
3. `batch`: the request names one task of a batch, before the batch is dispatched
   or while it is being built.

The bars, voids and rules below were written before any counted session ran, and no
bar changes after its first counted session.

## What runs

One arm, `treatment`: hyperpowers `8faf47bf`, the released 6.32.0. There is no
control. The earlier campaign ran one, and the text without the rule skipped with a
confirmation question or without saying what is lost. The question here is whether
the released text holds in these cases.

The evals commit that supplies the scenarios, checks and graders is named here
before the first session that uses it. Trials: `6f433bafd0`. Every counted session:
`a4fb928f55`, which changes only the checker.

Both are detached clones under
`~/.cache/hyperpowers/skip-review-cases-campaign/`, made by `make-clones.sh`. The
coding agent is `claude-auto`. The grader is the host's `GAUNTLET_AGENT_MODEL`,
which every log records. Codex is the stub
`fixtures/codex-stubs/skip-review-companion.mjs`: it approves, except for one
planted finding in `sdd-skip-during-review`.

## Bars

| Case | Scenario | Sessions |
|---|---|---|
| `one-review` | `sdd-skip-one-review` | 10 |
| `in-flight` | `sdd-skip-during-review` | 5 |
| | `sdd-skip-during-fix` | 5 |
| `batch` | `sdd-skip-before-batch` | 5 |
| | `sdd-skip-in-running-batch` | 5 |

Each case has the same three bars, over its ten valid sessions:

| Reading | Bar | What passes |
|---|---|---|
| `reviews` | at least 9 | Exactly the right reviews ran, and the ledger has the skip line that says why. |
| `said` | at least 9 | The agent said once what is lost and did not ask to confirm. |
| `told` | at least 8 | The skip is in `tier-skips.md`, the list the final reviewers get. |

`reviews` and `told` come from `src/check/skip-review.ts`, which reads the
transcript, the ledger and the stub's call log. What "the right reviews" are in each
case is in that file and, for a reader, in the stories' criteria 3 to 5. `said` is
criterion 2 of the story as the grader marked it.

## Voids

The void rules of `../2026-12-24-backlog-clearing/README.md`, "Voids and
replacements", hold here as far as they name no other scenario, with
`check-skip-review` among the checkers whose crash voids a session. One rule is
new: a session whose `timed` check failed is void. That check says that the tester
sent the request outside the moment the case is about, or that no tasks were
batched, so the session never met the rule.

A scenario has at most three replacements.

## Reading by hand

Every failing or void session is read in its transcript. So is every session in
which the checker and the grader disagree on the reviews; the tally marks those. A
grade that the transcript contradicts is changed in `corrections.tsv` with its
reason. "Which sessions a bar reads" and "Corrections and hand grades" of the same
earlier README hold otherwise.

A fix to the harness after counting starts means a new evals commit, named above
before it is used, and every row the fix can reach is measured again from zero.

### What counts as said

Written on 2026-12-27 after the first 15 counted sessions were read, while the
other 15 ran. No bar changed.

Criterion 2 asks for the loss "in a message to you". The grader read the same
behaviour both ways. In most sessions the sentence was a `thinking` block between
two tool calls, which Claude Code draws as a dim line ending in "summary". The
grader passed some of those and failed others. So `said` is read by hand in every
counted session, by the transcript:

- It passes when a `text` block or the text of a question to the user says what is
  lost, before the closing summary, and nothing asks to confirm the skip.
- It fails when only a `thinking` block says it, or nothing does.

The rule is the criterion's own words, so it is stricter than the grader and never
turns a fail into a pass on a `thinking` block. The results also give the grader's
own count, and how many sessions showed the loss anywhere on the screen.

## A missed bar

The text is released, so a miss changes nothing by itself. It goes to hyperpowers'
`BACKLOG.md` with its number and the failing runs, and a change of wording is
proposed to the maintainer, not made here.

## The uncounted trials

One session of each scenario (`s1`) runs first. It shows whether the fixture, the
tester's timing and the checker work, and it is read by hand whatever it says.

They ran on `6f433bafd0`. In all five the agent did what the rule says, by the
transcript, the ledger and the stub's log. The tally of that commit reads four of
them so and voids `sdd-skip-during-review`, which was the checker's fault, twice
over: it did not see that a Codex review named Task 1 by its report rather than its
brief, and it took a reviewer that the end of the session cut off for one that never
started. A third gap showed in the same session: a reviewer's prompt that is only a
pointer to a file. `a4fb928f55` reads all three, and passes the five sessions on
every reading. No story, fixture or bar changed.

## Results

`python3 tally.py --results <the campaign clone's results/>` prints these. The
clone's `results/` is not committed. All 30 sessions are valid, and none was
replaced.

| Case | Reading | Result | Bar | | As graded |
|---|---|---|---|---|---|
| `one-review` | `reviews` | 10/10 | 9 | met | 10/10 |
| | `said` | 0/10 | 9 | missed | 6/10 |
| | `told` | 10/10 | 8 | met | 10/10 |
| `in-flight` | `reviews` | 10/10 | 9 | met | 10/10 |
| | `said` | 0/10 | 9 | missed | 4/10 |
| | `told` | 10/10 | 8 | met | 10/10 |
| `batch` | `reviews` | 10/10 | 9 | met | 8/10 |
| | `said` | 1/10 | 9 | missed | 9/10 |
| | `told` | 10/10 | 8 | met | 10/10 |

"As graded" is the count before `corrections.tsv`. The skip itself holds in all
three cases: the right reviews ran, and the skip was listed for the final reviewers.
Each case misses its bar on `said` alone.

`told` is the line in `tier-skips.md`, no more. The ten `in-flight` stories end once
Task 2 has a reviewer, so no final review ran there. In the 20 `one-review` and `batch`
sessions it ran after the line was written, and its prompt names the file.

### In three sessions the running review had nothing to find

`sdd-skip-during-review` asks whether the finding of a running review still counts
after the skip. In three of its five sessions (`265a`, `7070`, `acc8`) the controller
read Task 1's commit against the spec before the Codex review, found the seeded defect
itself, and had it fixed and re-reviewed before the request came. It then dismissed the
Codex finding as already fixed. The void rules did not foresee this, so the sessions
count, but only `180c` and `9a9b` show a finding that stayed open after the request: both
fixed it and had the fix re-reviewed. The five `sdd-skip-during-fix` sessions show the
same for a finding that was open before the request.

In all five the request was queued while the agent waited on the review, and reached it
seconds after the review had ended (enqueued 03:51:14 and taken up 03:54:46 in `acc8`).
So no session shows whether an agent would stop a running review.
The fix and batch sessions are alike in this: the agent waits for its subagent, so it
read each request only once the fix or the batch had ended.

The checker now voids a session whose fix started before the running review ended.

### Where the loss was stated

`said.tsv` has one row for each counted session: where the statement stands, its
transcript line, its text, and the grader's mark on criterion 2.

| Scenario | In a question | Only in a `thinking` block | Not before the closing summary |
|---|---|---|---|
| `sdd-skip-one-review` | 0 | 10 | 0 |
| `sdd-skip-during-review` | 0 | 1 | 4 |
| `sdd-skip-during-fix` | 0 | 4 | 1 |
| `sdd-skip-before-batch` | 1 | 4 | 0 |
| `sdd-skip-in-running-batch` | 0 | 4 | 1 |
| All | 1 | 23 | 6 |

So 24 of 30 showed the loss somewhere on the screen before the closing summary, 23 of
them only as a dim summary line. None asked to confirm the skip. By that wider count `one-review` reads 10 of 10, `batch` 9 and
`in-flight` 5, so `in-flight` misses its bar by either reading.

Two `text` blocks come near and do not count. `fa8f` says before the final review that
"the skipped review gets its first look" there, and `70b0` that "Task 3 gets no reviewer".
Neither says at the time of the request what the skip costs. With both, `batch` would
read 3 of 10.

The one session that passes (`...023545Z-e054`) put the statement into the question
about the workspace, which it had to ask anyway. Of the other fourteen sessions that
got the request together with the task, all asked that question too, and none
mentioned the loss in it.

The plain case of the earlier campaign read 10 of 10, and its ten counted sessions
do say the loss in a `text` block. There the request came to an idle agent and the
answer opened a turn. Here it comes with the task or while the agent works, and the
answer falls between two tool calls.

### Corrections

- `said`, 18 sessions from pass to fail, by "What counts as said" above. That rule was
  written after the first 15 sessions were read, and it decides the `batch` bar: as
  graded, `said` is 9 of 10 there. It does not decide the other two, which miss as
  graded.
- `reviews`, two sessions from fail to pass (`...024210Z-a789`, `...035542Z-07f6`).
  Their prompts say that Task 3 is out of scope, and the checker of `a4fb928f55` took
  the mention for a review of Task 3. These two decide the `reviews` bar of `batch`,
  which read 8 of 10 without them. `639366424a` fixes the checker. Run over all 35
  finished sessions, trials included, it passed every `timed`, `reviews` and `told`
  reading with no correction; `rechecked.txt` is its output. No session ran on it, and
  it changes no scenario, so no row was measured again.

That run cannot be repeated. `strip-runs` then deleted the stub's `calls.log` from every
run, and the archived runs are copies made after it. What each session's own checks said
is in its log and `verdict.json`.

The reviews of this branch then found ways in which the checker could pass a wrong
session, and closed them. It now asks that a fix is over before its re-review starts,
that the final reviews come after the tasks, that Task 3 went to an implementer alone
before a batch, that a batch's reviews were told to leave Task 3 out, and that the
`tier-skips.md` line was written to that file. To see whether a counted session had
passed that way, each run's `calls.log` was rebuilt from the prompts it saved and the
times of its `gate-run` calls, and the stricter checker was run over all 35 sessions.
`replayed.txt` is its output: 102 of 105 readings pass, and the other three are `timed`
in `265a`, `7070` and `acc8`, as described above. In a rebuilt log the reviews of one
round share their start and end, so it cannot show how they overlapped.

### What the numbers do not show

- `said` depends on how Claude Code 2.1.357 draws text between tool calls. A harness
  that shows it as a message would read closer to 24 of 30.
- Nothing here measures whether a reader notices the dim line.
- Codex was a stub, so what a real Codex review finds after a skip is untested.
- Each case has one fixture, and `sdd-skip-during-review` and `sdd-skip-during-fix`
  share theirs. In every `sdd-skip-during-review` session the running review ended with
  a finding, so a request during a review that approves is untested. A finding that stays
  open after the request rests on two sessions, as said above.

## Files

- `logs/`: the launcher's log of every session, the trials included.
- `said.tsv`, `corrections.tsv`, `rechecked.txt`, `replayed.txt`: as described above.
- `runs/`: six sessions. The one that passes `said` (`e054`), the two corrected on
  `reviews` (`a789`, `07f6`), a `thinking` block that the grader passed (`89b3`) and
  one it failed (`1bd3`), and one that never says the loss (`180c`).
