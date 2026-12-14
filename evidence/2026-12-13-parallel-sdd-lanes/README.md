# Parallel SDD lanes campaigns

Two live campaigns: does subagent-driven development run independent plan
tasks as parallel lanes, and does the todo-list behavior hold when it does.

## Arms

- lanes: `scenarios/sdd-parallel-lanes`, 10 sessions. The fixture plan has
  Tasks 1 and 2 independent, Task 3 depending on Task 1 only, and Task 4
  depending on Tasks 2 and 3. Task 2's brief leaves a gap only the human
  partner can fill, and the harness answers the widget.
- regression: `scenarios/sdd-todo-list-mirrors-plan`, 10 sessions. Its plan
  has Tasks 3 and 4 ready together, so lanes run there too. The control of
  record is 20/20 on list content and 7/10 on the in-progress rule.

Both arms run with `--coding-agent claude-auto` against the hyperpowers
feature branch head. The pin is an argument to the launcher and is recorded in
each log.

## Bars

A bar that misses holds the release. Counts are over non-void runs.

Lanes (`check-lane-sequence --bar <bar>` records, and the run's other checks;
an Agent or AskUserQuestion call counts only when it got a non-error result):

- `paired`: Tasks 1 and 2 dispatched in one message, at least 8/10.
- `overlap`: at least one message holding a review or fix dispatch for one
  lane and a dispatch for the other, at least 7/10.
- `question`: the planted question asked in the same message as a dispatch
  for the other lane, at least 7/10.
- `refill`: Task 3 started before Task 2's merge, at least 7/10.
- `end`: the feature branch holds all four tasks, the final suite passes,
  `status` reads complete, no lane worktree is left, and the four modules
  and their tests exist and pass a smoke import, at least 9/10. The tally
  needs the post-phase `git-branch main`, the `finished` bar, the unittest,
  the `files-exist`, the worktree-list and the module smoke records all
  passing.

Regression (the `check-todo-sequence` record):

- `list`: list content, at least 9/10. It fails on an `at first dispatch:` or
  `final list:` reason. Reasons of another kind (for example `not completed
  after done`) fail neither bar.
- `inprogress`: the in-progress rule, at least 7/10. It fails on a
  `task <N>: no in-progress update` reason. A missing record, a failed record
  with no reason, or one with any line that is not one of the four replay
  reason forms (a `check-todo-sequence:` crash line, `no transcript found`)
  fails both bars.

A run is void when its verdict has no post-phase checks or no verdict exists,
when the verdict cannot be read, or when its log shows the source root drifted
(a `pin:` line with no matching clean `post-pin:` line). Voids are handled by
the rule in `docs/scenario-authoring.md` section 5.

## Commands

Run from this directory, with `SUPERPOWERS_ROOT` pointing at a clean checkout
at the pin (the launcher refuses with exit 2 otherwise, and exits 3 naming the
run when the root drifts between sessions):

    SUPERPOWERS_ROOT=<root> ./launch.sh lanes <pin> 10
    SUPERPOWERS_ROOT=<root> ./launch.sh regression <pin> 10

Sessions run one after another; the optional fourth argument resumes a
numbering. Read the campaign with:

    python3 tally.py .

It prints one `run=<id> arm=<arm> ...` line per run, then
`arm=lanes runs=<n> void=<v> paired=<p>/<n-v> overlap=... question=... refill=... end=...`
and `arm=regression runs=<n> void=<v> list=<p>/<n-v> inprogress=<p>/<n-v>`.
Only `logs/lanes-<i>.log` and `logs/regression-<i>.log` are read.

Tests: `python3 -m unittest test_tally.py test_launch.py`. The launcher tests
use a stub quorum and a stub `claude`; no agent session starts.

To commit run copies, follow `evidence/README.md` ("Before committing a run").
