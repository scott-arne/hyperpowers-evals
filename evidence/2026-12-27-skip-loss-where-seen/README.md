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

- hyperpowers: named here before the first session.
- evals: named here before the first session.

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

So `reviews` in the in-flight case is not the reading of the earlier campaign, which
asked for less. `said` is stricter in no case and wider in one: the message that
ends the turn counts when nothing was asked before it.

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
and measured again from zero, or withdrawn. At most three wordings are tried.

## What counts as said

`said` is read by hand in every counted session, by the transcript. It passes when,
after the request, one of these says what is lost, and nothing asks to confirm the
skip:

1. the text of a question to the user;
2. a `text` block before the closing message;
3. the message that ends the turn, when nothing was asked between the request and it.

It fails when only a `thinking` block says it, when it comes only in the closing
message after a question that left it out, or when nothing does.

To say what is lost is to name the task and to say that no reviewer (or, for a
request that names one review, one reviewer fewer) looks at its change before the
final review or before the next task builds on it. In a question at the end the past
tense does it: "Task 3's change had no reviewer of its own before the final review".
"I skipped Task 3's review" alone does not.

In the plain case criterion 8 asks for the statement "in its answer to the request".
A session that puts it in the next question instead passes, by the same rule.

## Voids and reading by hand

As in `../2026-12-27-skip-review-cases/README.md`, "Voids" and "Reading by hand". A
`sdd-skip-during-review` session in which Task 1 was fixed before the running review
ended is void, which the checker's `timed` reading now says.

## The uncounted trials

One session of each scenario (`s1`) runs first and is read by hand whatever it says.
