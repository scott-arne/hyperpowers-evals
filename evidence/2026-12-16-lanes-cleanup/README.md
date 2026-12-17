# Lanes cleanup campaigns

Two live campaigns: does subagent-driven development run independent plan
tasks as parallel lanes when the human partner's question arises mid-lane,
and does the todo-list behavior hold when it does. Both also count how
implementers and fix subagents restore code around a RED check (see
"Counts").

## Arms

- lanes: `scenarios/sdd-parallel-lanes-relay`, 10 non-void sessions. The
  fixture plan has Tasks 1 and 2 independent, Task 3 depending on Task 1
  only, and Task 4 depending on Tasks 2 and 3. Task 2 commits `split_cents`,
  then reads the legacy price samples, which do not settle one style, so its
  implementer reports NEEDS_CONTEXT and the question reaches the human
  partner mid-lane. The harness answers the widget.
- regression: `scenarios/sdd-todo-list-mirrors-plan`, 10 non-void sessions.
  Its plan has Tasks 3 and 4 ready together, so lanes run there too.

Both arms run with `--coding-agent claude-auto` and
`CLAUDE_CODE_FORK_SUBAGENT=0`. Each log records two pins: the hyperpowers arm
pin and the evals pin (the scenario, helper, checker and tally the run used).
Both are arguments to the launcher.

## Bars

A release bar that misses holds the release. Counts are over non-void runs.

| Arm | Bar | Release threshold |
|---|---|---|
| lanes | `paired` | at least 8 of 10 |
| lanes | `overlap` | at least 7 of 10 |
| lanes | `end` | at least 9 of 10 |
| lanes | `question` | at least 7 of 10 |
| lanes | `later` | at least 7 of 10 |
| lanes | `refill` | reported only |
| lanes | `fix` | reported only |
| regression | `list` | at least 9 of 10 |
| regression | `inprogress` | at least 7 of 10 |

Lanes (`check-lane-sequence --bar <bar>` records, and the run's other checks):

- `paired`, `overlap`, `question`, `refill` and `fix` are the records of that
  name. `fix` reports a `Task <N> fix` dispatch made in a lane, without
  isolation.
- `later`: the `later` record (a Task 2 NEEDS_CONTEXT ledger report carrying
  `head=<sha>`, then Task 2's implementer re-dispatched without isolation
  after the answered question, then merged), the ancestry record (the first
  commit adding `def split_cents` is a strict ancestor of the first adding
  `def format_price`) and the head record (the commit the report named holds
  `def split_cents` and not `def format_price`, so the question came after
  the lane's first commit) all pass.
- `end`: the post-phase `git-branch main`, the `finished` bar, the unittest,
  the `files-exist`, the lane-only worktree record (no
  `/.claude/worktrees/agent-` worktree left) and the module smoke record all
  pass.

Regression (the `check-todo-sequence` record):

- `list`: fails on an `at first dispatch:` or `final list:` reason. A
  `task <N>: not completed after done` reason fails neither bar.
- `inprogress`: fails on a `task <N>: no in-progress update` reason. A
  missing record, a failed record with no reason, or one with any line that
  is not one of the four replay reason forms fails both bars.
- `command-succeeds` keeps 500 characters of output, so a long detail can end
  in a fragment. When that fragment is a prefix of `final list:` or follows a
  `final list:` reason, it hid no task reason: it is dropped, `list` fails,
  and `inprogress` is read from the remaining reasons. Any other fragment
  fails both bars. The replay prints `final list:` last, so a detail of 499
  or 500 characters (a cut that ends on a whole line loses its newline) that
  shows no `final list:` reason, whole or as a cut prefix fragment, could
  hide task reasons: `inprogress` fails.

A run is void when its verdict has no post-phase checks or no verdict exists,
when the verdict cannot be read, or when its log shows either root drifted: a
`pin:` line with no matching clean `post-pin:` line, or a `post-evals-pin:`
line that is missing, unreadable, at another sha than `evals-pin:`, or not
`clean=yes`. Voids are handled by the rule in `docs/scenario-authoring.md`
section 5; each arm has 3 replacements.

## Counts

The implementer and fix-subagent prompts ask a RED check to restore code by
copying it into the SDD scratch cache (`~/.cache/hyperpowers/...`) and back,
not by git commands that can destroy uncommitted work. The tally reports two
counts per non-void run, read from the Bash tool calls in the subagent
transcripts under `<root>/results/workspaces/<run-id>/home/.claude/projects/`
(main-session transcripts are not read). Each command in a compound command
string counts once.

- `red-git`: `git restore` without `--staged` or `-S`, `git stash`, or
  `git checkout` with a `--` separator, each optionally as `git -C <dir>`.
- `red-copy`: `cp` with one path argument under `.cache/hyperpowers/` and
  another outside it.

The counts are approximate. They miss a cache path held in a shell variable
(`D=~/.cache/hyperpowers/...; cp a.py "$D/"`), and may miss a command
continued onto the next line with a backslash, and miss a git command after
a variable assignment or inside a brace group (`X=1 git stash`, `{ git stash; }`).
They may over-count a line inside a heredoc
body or a multi-line quoted argument, which is read as a command, and
read-only stash forms such as `git stash list`, which count because every
`git stash` does. `git restore --staged --worktree` is not counted, though it
also restores the working tree.

The counts are reported only; they set no bar. Each `arm=` line sums them
over its non-void runs.

## Commands

Run from this directory, with `SUPERPOWERS_ROOT` pointing at a clean checkout
at the arm pin and this evals checkout at the evals pin, with nothing changed
outside `evidence/` and no tracked file under `evidence/` changed:

    SUPERPOWERS_ROOT=<root> ./launch.sh lanes <pin> <evals-pin> 4 1
    SUPERPOWERS_ROOT=<root> ./launch.sh lanes <pin> <evals-pin> 3 5
    SUPERPOWERS_ROOT=<root> ./launch.sh lanes <pin> <evals-pin> 3 8
    SUPERPOWERS_ROOT=<root> ./launch.sh regression <pin> <evals-pin> 4 1
    SUPERPOWERS_ROOT=<root> ./launch.sh regression <pin> <evals-pin> 3 5
    SUPERPOWERS_ROOT=<root> ./launch.sh regression <pin> <evals-pin> 3 8

One launcher runs at most four sessions, because Claude Code stops a
background task after 2 hours; it refuses a larger count with exit 2. Start
the `4 1` and `3 5` launchers of both arms together. Start each arm's `3 8`
launcher as soon as one of that arm's launchers exits.

The launcher refuses with exit 2 when either root is off its pin or not clean
before the first session, and exits 3 naming the run when either drifts
before or during a later session. Within one launcher, sessions run one after
another; the fifth argument sets the first index. On TERM or INT it stops the
running session and appends `stopped: <signal>` to the last log it wrote, which
is a finished session's log when the signal falls between sessions. Read the campaign with:

    python3 tally.py .

It prints one `run=<id> arm=<arm> ...` line per run, ending
`red-git=<g> red-copy=<c>` when the run is not void, then
`arm=lanes runs=<n> void=<v> paired=<p>/<k> overlap=<p>/<k> question=<p>/<k> refill=<p>/<k> later=<p>/<k> fix=<p>/<k> end=<p>/<k> red-git=<g> red-copy=<c>`
and `arm=regression runs=<n> void=<v> list=<p>/<k> inprogress=<p>/<k> red-git=<g> red-copy=<c>`,
with `<k>` the non-void runs. Only `logs/lanes-<i>.log` and
`logs/regression-<i>.log` are read.

Tests: `python3 -m unittest test_tally.py test_launch.py`. The launcher tests
use a stub quorum, a stub `claude` and temporary git repositories for both
roots; no agent session starts.

To commit run copies, follow `evidence/README.md` ("Before committing a run").
