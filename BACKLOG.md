# 2026-12-11: todo-sequence lexer reads << inside (( )) as a heredoc

`sddStateCalls` in `src/check/todo-sequence.ts` registers a heredoc for the `<<` in top-level arithmetic, so `(( n = 1<<2 ))` followed by a call on the next line counts nothing. Inside `$((...))` it is harmless. Controller commands rarely use top-level `((`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review

# 2026-12-11: replay's fixture-head record can be overwritten by an agent process that outlives the run

The runner writes `<runDir>/fixture-head` from memory after the Gauntlet drive ends, but a process the Coding-Agent started in the background can outlive the run, wait for the record and replace it, and `replay-post-checks` then trusts the forged id. Live verdicts are unaffected, since they read `QUORUM_FIXTURE_HEAD` from the runner. Finding and killing such processes by an environment marker is unsound on macOS: system binaries such as `/bin/sh` hide their environment from `ps -E` (measured on macOS 26.7.3), and a daemonized or setsid process has no ancestry left to follow. The fix is OS-level write denial of the record (`sandbox-exec` on macOS, Landlock or bwrap on Linux), which conflicts with agents that start their own sandbox and needs its own design. A ready RED test is saved as `evidence/2026-12-11-small-defects-round/wave5-detached-forge-test.patch` in this repository.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final Codex gate round 3

# 2026-12-11: todo-sequence lexer lets a case in malformed $(( swallow the command

When `$((` is never closed, a reserved-word `case` inside it opens a case the lexer never closes, so the rest of the command counts nothing. Well-formed arithmetic is unaffected, and SDD controller commands do not produce this shape.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 4 re-review

# 2026-12-11: todo-sequence lexer ends $(...) at a case pattern inside a function body

In `$(function f { case x in a) ;; esac; })`, `function` and `f` are not reserved words to the case state machine, so the pattern `)` still closes the substitution and a later top-level call can be misread. The lexer behaved the same before the state machine.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 4 re-review

# 2026-12-11: todo-sequence lexer differs from bash on extglob patterns with parentheses

A case pattern such as `@(x|y))` is read with the extglob parentheses as ordinary paren depth, so it can differ from bash on where the pattern ends. This is a known limit of the case state machine.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 3

# 2026-12-13: command-succeeds drops the stderr of a passing check

`command-succeeds` in `src/check/fs-verbs.ts:353-360` keeps a command's stderr only when the check fails, so a warning such as `check-todo-sequence: <file>:<n>: skipped unparseable line` never reaches a passing check record. That is the case where a lost mid-file line could have flipped the result. A fix needs a warning channel on passing records that the runner, the composer and `rescore.sh` all carry. Two related details: on a failing check the detail puts stdout before stderr and cuts it at 500 bytes, so a warning can be truncated; and the `REASON` regex in `evidence/2026-12-10-sdd-todo-list/tally.py` (`todo-sequence:\s*(.*)`, unanchored) would report that warning instead of the error in the non-invertible path. That campaign is finished and its tally did not move.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-minors-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-13-minors-sweep.md`, Task 2 Codex gate round 1 and final review

# 2026-12-13: no automated test runs the scenario seed pre-check

The pre-check in `scenarios/sdd-todo-list-mirrors-plan/checks.sh` and the two dispatch-guard scenarios tests `1.json`, `2.json` and `3.json` with one `test -f` chain, and nothing runs it outside a live session. It was exercised by hand against a temporary HOME: all three present gave rc 0, and each one missing gave rc 1.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-minors-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-13-minors-sweep.md`, Task 4 review

# 2026-12-14: lane check's brief-path fallback can classify a reviewer as an implementer

`dispatchTask` in `src/check/lane-sequence.ts` falls back to a `task-<N>-brief.md` path in the prompt when an Agent description does not follow the `Task <N> <role>` contract, and treats that dispatch as an implementer. A reviewer prompt that names the brief is then read as an implementer, so `paired` can pass falsely, but only for a controller that is off the description contract. Kept and deferred by the human partner.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-parallel-sdd-lanes-design.md`, plan `docs/hyperpowers/plans/2026-12-13-parallel-sdd-lanes-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-14: no test dispatches the sdd-parallel-lanes scaffold helper

No test runs `scaffold_sdd_parallel_lanes` into a temporary workdir and checks the tracked tree and the commit message (the implementer's smoke run reported 6 files; the fixture holds 5). `quorum check` and the core plan's smoke run cover it indirectly.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-parallel-sdd-lanes-design.md`, plan `docs/hyperpowers/plans/2026-12-13-parallel-sdd-lanes-evals.md` (removed at finish; in git history), Task 3 review

# 2026-12-14: tally test for malformed checks asserts only that the run is not void

`test_tally.py`'s mixed-entries case (`checks: [1, {...}]`) checks only that the run line is not void; it does not assert the bars the surviving record produces.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-parallel-sdd-lanes-design.md`, plan `docs/hyperpowers/plans/2026-12-13-parallel-sdd-lanes-evals.md` (removed at finish; in git history), final review re-run

# 2026-12-14: tally fails inprogress on a cut check-todo-sequence detail

`command-succeeds` keeps only the first 500 bytes of a check's output (`src/check/fs-verbs.ts:357-359`). A failing list reason prints the subject list twice, so the detail is often cut, and its last line is a fragment that matches none of the four reason forms; `evidence/2026-12-13-parallel-sdd-lanes/tally.py` then fails both regression bars. That is right when the cut falls inside the `task <N>:` lines, but `replayTodoSequence` prints every `task` reason before any `final list:` reason, so when a `final list` line (whole or partial) is visible no in-progress reason was hidden, and `inprogress` should stay determinate. It only affects runs whose `list` already fails; 1 of the 10 stored 2026-12-10 control verdicts scores `inprogress=fail` this way. Fix before the regression arm decides a release, or rescore cut runs from transcripts as `evidence/2026-12-10-sdd-todo-list/rescore.sh` does.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-parallel-sdd-lanes-design.md`, plan `docs/hyperpowers/plans/2026-12-13-parallel-sdd-lanes-evals.md` (removed at finish; in git history), final review re-run 2
