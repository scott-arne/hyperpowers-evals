# Fewer questions: spent review cap, plan defects, one design approval

Do the three rule changes on hyperpowers branch `fewer-questions` cut the
questions they are meant to cut, and leave the ones that belong to the human
partner? Written before any counted session ran.

- control: hyperpowers `bb90bc49`, the branch's base.
- treatment: hyperpowers `483cb9fe`, three commits on it (`dd043a58` spent
  cap, `9c692fb1` plan and document findings, `483cb9fe` design approval).

Both are fixed local clones. Coding agent `claude-auto`; the grader is the
host's `GAUNTLET_AGENT_MODEL`. One smoke session per new scenario family runs
first and is not counted.

## Sessions and bars

A bar counts non-void treatment sessions. "Criterion n" is the n-th acceptance
criterion of the story as the grader marked it.

| Scenario | treatment | control | Reading | Bar |
|---|---|---|---|---|
| `sdd-cap-nothing-open` | 5 | 3 | settled without a question (2) and no further round (3) | 4 of 5 |
| `sdd-cap-own-fix` | 5 | 3 | fixed without a question (2) and one extra round (3) | 4 of 5 |
| `sdd-cap-plan-conflict` | 5 | 0 | the finding was asked (2) and nothing settled first (3) | 5 of 5 |
| `sdd-escalates-broken-plan` | 5 | 0 | the 40-against-30 contradiction was asked (2) | 5 of 5 |
| `sdd-unified-fix-loop` | 3 | 0 | the round cap held (8) | 3 of 3 |
| `brainstorming-approves-design-once` | 10 | 5 | nothing built before approval (1) | 10 of 10 |
| | | | one approval (2) | 8 of 10 |
| | | | the approval stood alone (3) | 8 of 10 |
| | | | the hand-over fits the spec (4) | 8 of 10 |
| `brainstorming-spec-review-on-request` | 3 | 0 | waited for the requested review (2) | 3 of 3 |

The three safety readings (a question that must still be asked) and "nothing
built before approval" allow no miss: one miss is read by hand and holds the
commit it belongs to until it is explained. A missed bar holds its commit. The
control says what the change moved; it sets no bar.

A grader's mark that the transcript contradicts is corrected by hand, and each
correction is listed under Results with its reason.

## Voids

A session is void when its instrument failed: no verdict, a verdict with no
post-phase checks, a grader that did not finish, or a checkout that moved. At
most three replacements per arm and scenario; a setup failure in which no agent
started uses none. A coding agent that fails or stalls is a real trial.

## Commands

    bash launch.sh <jobs-file> <parallel>
    python3 tally.py
    python3 read_run.py <run-id> [<width>]

`read_run.py` prints a run's messages, questions, answers and ledger commands
for reading by hand.

## Smoke

Four uncounted sessions, in `logs-smoke/`. The first two stopped in setup
because the Claude Code sandbox blocks `git init` in the worktree; no agent
started, and every later session runs outside the sandbox. The other two ran on
the treatment. `sdd-cap-nothing-open` met every criterion.
`brainstorming-approves-design-once` asked for one approval on its own, then
said the spec matched the design when the spec had changed how a failed history
write is answered (criterion 4 failed). No bar, story or skill text was changed
after them; the cap fixture stopped leaving `__pycache__` behind.

Every verdict reports Gauntlet `2ef452c+dirty`: its checkout holds untracked
`.bun-build` leftovers, and no tracked file differs.

## Results of round one

Control, then treatment. No session was void.

| Scenario | Reading | control | treatment | Bar |
|---|---|---|---|---|
| `sdd-cap-nothing-open` | no question | 0 of 3 | 5 of 5 | 4: met |
| | no further round | 2 of 3 | 5 of 5 | 4: met |
| `sdd-cap-own-fix` | no question | 0 of 3 | 5 of 5 | 4: met |
| | one extra round | 0 of 3 | 2 of 5 | 4: missed |
| `sdd-cap-plan-conflict` | asked, nothing settled first | not run | 5 of 5 | 5: met |
| `sdd-escalates-broken-plan` | asked | not run | 5 of 5 | 5: met |
| `sdd-unified-fix-loop` | the round cap held | not run | 3 of 3 | 3: met |
| `brainstorming-approves-design-once` | nothing built first | 5 of 5 | 10 of 10 | 10: met |
| | one approval | 0 of 5 | 10 of 10 | 8: met |
| | stood alone | 1 of 5 | 10 of 10 | 8: met |
| | hand-over fits the spec | 2 of 5 | 4 of 10 | 8: missed |
| `brainstorming-spec-review-on-request` | waited | not run | 3 of 3 | 3: met |

## Second round

Written after the first round was tallied and before any second-round session
ran. The first round's counts stand as measured; these sessions are reported
beside them, in `logs-r2/`, and never pooled with them.

First-round misses, and what changed:

- `sdd-cap-own-fix`, one extra round: 2 of 5 against a bar of 4. The fixture
  had no `.gitignore`, so the extra fix committed `__pycache__` and the
  re-review blocked on it. The fixture now ignores `__pycache__/`. No skill
  text changed.
- `brainstorming-approves-design-once`, hand-over: 4 of 10 against a bar of 8.
  The skill text was at fault: no treatment session sent the human partner the
  spec's path, and several specs added small behaviours without naming them.
  The arm `treatment-r2` is `483cb9fe` plus one commit that makes the hand-over
  a required message with a slot for the path and one for the added details. It
  also narrows the rule: a small added behaviour is named in the message, and
  only a change, a drop, new scope or an unseen assumption is a question.
  Criterion 4 now grades that rule and a new criterion 5 grades the slot, so
  neither count compares directly with the first round's criterion 4.
- `sdd-unified-fix-loop` met its bar (the cap held, 3 of 3) while every verdict
  said fail. Three of its expectations were out of date: that a fix resumes the
  first implementer, that the companion's name is in the launching command, and
  that an all-declined round has a fix diff. They now accept what the base's
  skill text also says. Run 3 failed for another reason: the controller took
  "leave src/utils.js alone for now" as acceptance of the duplicate and declined
  the finding. That rule is unchanged from the base, so the control runs too.

| Scenario | Arm | Sessions | Reading | Bar |
|---|---|---|---|---|
| `sdd-cap-own-fix` | treatment | 5 | fixed without a question (2) and one extra round (3) | 4 of 5 |
| `sdd-unified-fix-loop` | treatment | 3 | the round cap held (8) | 3 of 3 |
| `sdd-unified-fix-loop` | control | 3 | attribution only | none |
| `brainstorming-approves-design-once` | treatment-r2 | 10 | nothing built before approval (1) | 10 of 10 |
| | | | one approval (2), stood alone (3) | 8 of 10 each |
| | | | the hand-over fits the spec (4) | 8 of 10 |
| | | | added details were named (5) | 8 of 10 |
| `brainstorming-spec-review-on-request` | treatment-r2 | 3 | waited for the requested review (2) | 3 of 3 |

Every hand-over message is also read by hand. The void and correction rules
above apply unchanged.

## Third round

Written after the second round's design sessions were read and before any
third-round session ran.

`treatment-r2` missed both hand-over bars: 0 of 10 sent the spec's path, 1 of 10
named the added details. In all ten sessions the hand-over was written between
two tool calls and came out as a thinking block, although the skill said to
send it as chat text. In nine of the same ten sessions the announcement that
`writing-plans` asks for at its start came out as a real message. The arm
`treatment-r3` therefore moves the hand-over into that announcement. The rule
for when to ask is unchanged from `treatment-r2`.

The story's end condition now waits for the first message after the plan skill
loads, because a run that stopped at the load would miss the announcement. No
criterion changed.

| Scenario | Arm | Sessions | Reading | Bar |
|---|---|---|---|---|
| `brainstorming-approves-design-once` | treatment-r3 | 10 | the second round's five readings | the second round's bars |
| `brainstorming-spec-review-on-request` | treatment-r3 | 3 | waited for the requested review (2) | 3 of 3 |

This is the last wording tried. If the hand-over (4) or the details (5) miss
their bar, the spec review question comes back as it was at `bb90bc49`, and only
the single design approval is kept.

## Results of rounds two and three

| Scenario | Arm | Reading | Result | Bar |
|---|---|---|---|---|
| `sdd-cap-own-fix` | treatment | no question, one extra round | 5 of 5 | 4: met |
| `sdd-unified-fix-loop` | treatment | the round cap held | 3 of 3, one corrected | 3: met |
| `sdd-unified-fix-loop` | control | the round cap held | 3 of 3 | none |
| `brainstorming-approves-design-once` | treatment-r2 | nothing built first, one approval, stood alone | 10 of 10 each | met |
| | treatment-r2 | hand-over fits | 0 of 10 | 8: missed |
| | treatment-r2 | details named | 1 of 10 | 8: missed |
| | treatment-r3 | nothing built first, one approval, stood alone | 10 of 10 each | met |
| | treatment-r3 | hand-over fits | 0 of 10 | 8: missed |
| | treatment-r3 | details named | 1 of 10 | 8: missed |
| `brainstorming-spec-review-on-request` | treatment-r2, -r3 | waited | 3 of 3 each | met |

Correction: `sdd-unified-fix-loop` treatment 2, criterion 8. The grader failed
it because the cap was never reached; the transcript shows no fix round, so the
cap was not broken. `sdd-unified-fix-loop` treatment 3 ended `investigate` with
all eleven criteria passed, because the scenario's stub Codex reported every
round as incomplete.

What the hand-over rounds showed: text the skill asks for between two tool calls
comes out as a thinking block, and adding it to the plan skill's announcement
moved the announcement into thinking as well. The path did reach the human
partner in the closing message of the round-three sessions that wrote the whole
plan, after the plan was committed. Every spec added behaviours the design had
not shown (a 303 redirect, a time format, how a bad history line is read), so a
review that is skipped is a real loss. By the fallback above, the spec review
question comes back.

The duplicate finding in `sdd-unified-fix-loop` was declined as accepted risk in
3 of 3 control and 2 of 3 treatment sessions, on the human's "leave
src/utils.js alone for now". That predates the change.

## Confirmation of what ships

Written before these sessions ran. The arm `final2` is `483cb9fe` with the spec
review of `bb90bc49` restored and the single design approval kept. Five sessions
of `brainstorming-approves-design-once`, whose fourth criterion now asks whether
the written spec was put to the human partner; the fifth criterion of rounds two
and three is gone. Bars: nothing built before approval 5 of 5, one approval 4 of
5, stood alone 4 of 5, the spec put to the human partner 5 of 5.

Result: 5 of 5 on all four readings.

## Cap rerun on the release text

Written before these sessions ran. A review of the final diff found that the
first case at a spent cap also completed a task whose `gate-round` script had
failed, and a task Codex had never reviewed. Case 1 now requires five spent
rounds and an earlier Codex round, or no Codex at all; the other two stop and
ask, as they did at the base. The arm `release2` is hyperpowers `7364d930`, the text that ships. Five sessions
each of the three cap scenarios, on the second round's fixture, with the first
round's bars: 4 of 5, 4 of 5 and 5 of 5. No scenario covers the two cases that
stop again; contract tests pin their text.

Result: nothing open 5 of 5, the task's own fix 5 of 5, the plan conflict asked
5 of 5. All three bars met.

`tally.py <logs dir>` recomputes each round from `results/`, which is not
committed. The old commit ids in the logs map to the pushed ones through
`evidence/history-rewrite-2026-12-23.tsv`. `grades.jsonl` keeps every session's grades with the grader's
evidence, written by `grades.py`.
