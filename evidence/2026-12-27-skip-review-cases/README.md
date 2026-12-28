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
