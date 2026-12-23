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
