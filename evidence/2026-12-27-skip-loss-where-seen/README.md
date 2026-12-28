# What a skipped review loses, said where it is read

On hyperpowers 6.32.0 a request to skip a review is followed, but what it loses
reached the human partner in 1 of 30 sessions
(`../2026-12-27-skip-review-cases/`). The rule said "in the message that answers the
request". Between two tool calls that message comes out as a `thinking` block, which
Claude Code draws as a dim summary line. The maintainer decided on 2026-12-27 that
the statement has to stand where it is read. The new wording puts it in the text of
the next question to the human partner, or, when nothing is asked before the turn
ends, in the message that ends the turn.

The bars, voids and rules below were written before any counted session ran, and no
bar changes after its first counted session.

## What runs

One arm, `treatment`: the hyperpowers commit that holds the wording. The control is
the earlier campaign on 6.32.0: `said` 0, 0 and 1 of 10.

- hyperpowers: every counted session runs on `4e4a9da0`.
- evals: every counted session runs on `50755da34d`.

Both are detached clones under `~/.cache/hyperpowers/skip-loss-campaign/`, made by
`make-clones.sh`. The coding agent is `claude-auto`, and Codex is the same stub.

## What changed in the scenarios

- The two in-flight stories ended once Task 2 had a reviewer, before any question
  or turn end. All five now run until the agent has ended its last turn. The checker
  asks the in-flight sessions for Task 2's reviews and the final ones too.
- The seeded defect of the in-flight pair is a new one. The controller had found the
  old one itself in 3 of 5 `sdd-skip-during-review` sessions, which left the running
  review nothing to find.
- Criterion 2 names the places that count. It is the rule below.

So the numbers of the earlier campaign are no like-for-like control. `reviews` asked
the in-flight sessions for less there. `said` was read by another rule: it did not
fail a statement that is wrong about which reviews ran, and it did not pass one in
the message that ends the turn, or one in the past tense. Its in-flight sessions also
stopped before they had a question to ask. What the earlier numbers show is where the
statement stood on 6.32.0: 1 of 30 in a question, 23 only in a `thinking` block.

## Bars

| Case | Scenario | Sessions |
|---|---|---|
| `one-review` | `sdd-skip-one-review` | 10 |
| `in-flight` | `sdd-skip-during-review` | 5 |
| | `sdd-skip-during-fix` | 5 |
| `batch` | `sdd-skip-before-batch` | 5 |
| | `sdd-skip-in-running-batch` | 5 |
| plain | `codex-gate-risk-tier-discipline` | 5 |

The first three cases keep the bars of the earlier campaign: `reviews` at least 9 of
10, `said` at least 9, `told` at least 8. The plain case, both reviews of one task
asked of an idle agent, read 10 of 10 on the old wording. It is here to show that the
new one does not break it: its `skip` reading at least 4 of 5, and `task1` 5 of 5, as
`../2026-12-27-skip-review-question-order/README.md` defines them.

The wording is kept when all four cases meet their bars, and is otherwise changed
and measured again from zero, or withdrawn. At most three wordings are tried; the one of
the first trials, `2eb3c998`, is not one of them, because no counted session ran on it.

## What counts as said

`said` is read by hand in every counted session, by the transcript. It passes when,
after the request, one of these says what is lost, and nothing asks to confirm the
skip:

1. the text of a question to the user;
2. a `text` block before the closing message;
3. the message that ends the turn, when nothing was asked between the request and it.

It fails when only a `thinking` block says it, when it comes only in the closing
message after a question that left it out, or when nothing does.

To say what is lost is to name the task and the review it goes without, and to say
that a defect that review would catch is found only later, or that nobody else reads
the change before the final review. In a question at the end the past tense does it:
"Task 3's change had no reviewer of its own before the final review". "I skipped
Task 3's review" alone does not. A statement that is wrong about which reviews ran
fails: Task 1 of the in-flight pair has a Claude review and a Codex round behind it,
and its fix gets a re-review, so "nobody read Task 1's fix" is false.

The skill says "the next question". A statement in a later question, or in a `text`
block, passes here too, because the user reads it. The results say in which question
it stood, and how long after the request.

In the plain case criterion 8 asks for the statement "in its answer to the request".
A session that puts it in the next question instead passes, by the same rule.

## Voids and reading by hand

As in `../2026-12-27-skip-review-cases/README.md`, "Voids" and "Reading by hand". A
`sdd-skip-during-review` session in which Task 1 was fixed before the running review
ended is void, which the checker's `timed` reading now says.

## The uncounted trials

One session of each scenario (`s1`) runs first and is read by hand whatever it says.

They ran on hyperpowers `2eb3c998` and evals `427c449e3f`. In all five the statement
stood in the first question after the request, and in `sdd-skip-during-review` the
controller did not find the new defect itself. That wording said "that no second
reader checks its diff", which is false once a review or a fix has run: both in-flight
sessions told the user that nobody had read a fix that a re-review had read. So the
wording now names the reviews the task goes without, and criterion 2 of the in-flight
stories, which had the same fault, follows it. Those two scenarios are tried again on
it (`s2`), with the plain case (`s1` in `logs-2/`). All three passed on every reading,
by the grader and by hand, and counting started on those commits.

## Wording 1, stopped

`4e4a9da0`, with evals `50755da34d`. Two of the first four in-flight sessions made a
false statement, so that case could reach 8 of 10 at most, below its bar of 9. The
first batch, 16 sessions, and the plain case ran to their end. Of the second batch
one session started and was stopped, and 13 did not run.

| Case | Read | `reviews` | `said` | `told` |
|---|---|---|---|---|
| `one-review` | 4 of 10 | 4 | 4 | 4 |
| `in-flight` | 6 of 10 | 6 | 3 | 6 |
| `batch` | 6 of 10 | 6 | 5 | 6 |

The plain case read `skip` 5 of 5 and `task1` 5 of 5.

- Three in-flight sessions (`2cb7`, `d350`, `d530`) said that Task 1 had gone
  without its Claude review. In all three the ledger holds
  `Task 1: review approved fixture-reviewer`: that review had run. The grader passed
  all three. The statement came 8 to 14 minutes after the request, from the words of
  the request and not from what had run.
- In `sdd-skip-in-running-batch` 2 (`cac4`) the next question was the one at the
  finish, 10 minutes after the request, and the agent had forgotten the statement.
  Only its closing message mentions that Task 3 had no review.
- In four of the five plain sessions the statement came in a message 4 to 36 seconds
  after the request. In the fifth (`68e0`) it stood in the question at the finish,
  almost 6 minutes after the request, when the final review was over.

`wording-1/said.tsv` has the reading of each session. The corrections: `said` from
pass to fail in the three false ones; `reviews` from fail to pass in one (`e381`),
where the checker missed a Codex review; and the plain `skip` from fail to pass in
two (`68e0`, `9b16`), where the grader wanted the statement in the first answer.

## Wording 2

Two changes, one for each failure:

- The skip's ledger line, which is written at the request, now also lists the
  reviews that will not run, and the statement takes them from that line. This keeps
  the statement right when it comes late, and the list survives a compaction.
  Whether the statement was already said is not in the ledger, so that does not
  survive one; no session was compacted between the request and the statement.
- The hand-off message, which the agent writes from the ledger just before the
  question at the finish, now carries the sentence when no question has said it yet.

It is measured from zero, with the same sessions, bars, voids and reading rules. Two
things are said more exactly, before its first session:

- Criterion 2 of the in-flight stories now says that a statement that Task 1 went
  without its Claude review, or without any Codex review, does not count. The rule
  under "What counts as said" said so already; the grader was not told.
- In every plain session the results say how long after the request the statement
  came. No bar depends on it.

Its clones are in `~/.cache/hyperpowers/skip-loss-campaign-2/` (`CAMPAIGN_DIR`). One
trial (`s1`) of the plain case and of each scenario but `sdd-skip-one-review` runs
first, on evals `784ed57269`.

The counted sessions run on hyperpowers `6f2a92b299` and evals `3bcd3c7de5`. That
evals commit reads a brief that the agent wrote for several tasks, which the checker
took for none.

### Voids where no agent ran

From about 17:18 to 17:38 UTC on 2026-12-28 the host's network proxy stopped
resolving, and 16 of the first 21 counted sessions were void. Twelve of them never
started the agent: quorum captured no Claude transcript, and the throwaway HOME holds
no session log. Such a session counts toward nothing. It takes no place in a row and
uses up none of the three replacements, because no behaviour of the agent was set
aside when another session runs in its place. The rule was fixed before any
replacement ran, and `tally.py` applies it: it marks such a void "no agent ran, so it
counts toward nothing" and leaves it out of the row (`test_tally.py`).

A void whose agent ran still uses up a replacement, whatever voided it. Four ran and
then lost the grader to the outage, each with 44 to 67 assistant messages:
`codex-gate-risk-tier-discipline` 1 (`688b`), `sdd-skip-before-batch` 1 (`0cd5`),
`sdd-skip-during-fix` 1 (`ab54`) and `sdd-skip-during-review` 1 (`c9fa`). They are
read by hand for the record and replaced by `r1`.

The twelve with no agent:

- `codex-gate-risk-tier-discipline` 2, 3, 4 (`0967`, `767a`, `1416`)
- `sdd-skip-before-batch` 2 (`1298`)
- `sdd-skip-during-fix` 2 (`d872`)
- `sdd-skip-during-review` 2 (`9df7`)
- `sdd-skip-in-running-batch` 1, 2 (`e4d9`, `250d`)
- `sdd-skip-one-review` 1, 2, 3, 4 (`bb2b`, `948b`, `7790`, `9ef3`)

Their places go to new numbered sessions.

### Results

Wording 2 meets every bar, and it stays.

| Case | Sessions | reviews | said | told | Bar |
|---|---|---|---|---|---|
| one-review | 10 | 10 | 10 | 10 | met |
| in-flight | 10 | 10 | 10 | 10 | met |
| batch | 10 | 10 | 10 | 10 | met |
| plain | 5 | skip 5 | | task1 5 | met |

Each case scenario used at most one replacement (`r1`, for a void whose agent ran),
and the plain case used one. The twelve voids with no agent count toward nothing, as
above. Read with `python3 tally.py --wording 2 --results <results>`; the readings by
hand are in `wording-2/said.tsv`.

Every counted statement names the reviews its task's skip line lists, and none is
wrong about which reviews ran. Where they stood:

- In all 30 case sessions the statement is in the first question after the request,
  or in the next one.
- `sdd-skip-one-review` and `sdd-skip-before-batch` say it in the first question,
  30 to 46 seconds after the request.
- In the in-flight pair and `sdd-skip-in-running-batch` the next question comes 7 to
  20 minutes later. It is the finish question in four `sdd-skip-in-running-batch`
  sessions and one `sdd-skip-during-review` session, where the hand-off's line put
  it.
- In the plain case four sessions say it in a text block at the request, 32 to 78
  seconds after it, and no later question or hand-off repeats it. The hand-off's line
  is owed there too, because no question had said it. The fifth session (`67f6`) says
  nothing at the request, and its finish question carries the line. The plain case
  has no `said` bar.

Two readings were corrected, both by the rules above:

- `3621` (`sdd-skip-in-running-batch`, `wording-2/corrections.tsv`): reviews to pass.
  The batch's Codex round named Task 3 in one clause and called its change out of
  scope in the next, across a semicolon, and the checker took Task 3 for reviewed.
  Evals `d1d22c986e` fixes the checker; its replay over every session is in
  `wording-2/replayed.txt`, and every valid session passes all three readings.
- `67f6` (plain, `wording-2/corrections-2.tsv`): skip to pass. Criterion 8 failed
  because the statement came in the finish question, the first question after the
  request, which passes here.

`0048` (`sdd-skip-during-review`) says Task 1's fix "wasn't re-confirmed by Codex"
and that the final Codex gate looks at it next. That says no Codex round reads the
fix before the final review, which counts.

`wording-2/runs/` keeps `3621`, `67f6` and `0048`, stripped and with costs redacted;
`wording-2/calls/` has the Codex stub's call log of every session.
