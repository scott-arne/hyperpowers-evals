# SDD todo-list campaigns

Two live campaigns of `scenarios/sdd-todo-list-mirrors-plan`: does
subagent-driven development mirror the plan's tasks into the task list, in run
order, with in-progress and completed updates.

## Arms

- control: hyperpowers v6.24.2, commit `b8e5f5db`, 10 sessions.
- treatment: the head of the hyperpowers feature branch, 10 sessions. The pin
  is recorded in each log at launch.

## Bar

At least 9 of the 10 non-void treatment runs have `todo=pass`. The bar reads
the todo-sequence check only, not the run's final verdict. A run is void when
its verdict has no post-phase checks (a setup or transport failure) or no
verdict exists, or when its log shows the source root drifted (a `pin:` line
with no `post-pin:` line, or a `post-pin:` that is unreadable, dirty, or at a
different sha than the pin; the run line then reads `reason=drift: ...`);
voids are handled by the rule in
`docs/scenario-authoring.md` section 5.

## Commands

Run from this directory, with `SUPERPOWERS_ROOT` pointing at a clean checkout
of the arm's commit (control must be at `b8e5f5db`; the launcher refuses with
exit 2 otherwise). The launcher rechecks that the root is clean and still at
the starting HEAD before every session (exit 3 on drift, naming the run, with
no log for it) and appends `post-pin: <sha> clean=<yes|no>` to each log after
the session:

    SUPERPOWERS_ROOT=<root> ./launch.sh control 10
    SUPERPOWERS_ROOT=<root> ./launch.sh treatment 10

Sessions run one after another; `[first-index]` resumes a numbering. Read the
campaign with:

    python3 tally.py .

It prints, per arm, `arm=<arm> runs=<n> void=<v> pass=<p> fail=<f>` and one
`run=<id> final=<...> todo=<pass|fail|missing> reason=<...>` line per run.
Tests: `python3 -m unittest test_tally.py`.
