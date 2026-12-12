# 2026-12-10: todo-sequence counts an errored Agent call as the first dispatch

`replayTodoSequence` in `src/check/todo-sequence.ts` takes the first `Agent` tool call as the first dispatch before it checks the call's result, so a dispatch whose result errored or never arrived still fixes the list snapshot that rule 1 compares. Counting the attempt is defensible; decide whether only a successful dispatch should count.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-10-sdd-todo-list-design.md`, plan `docs/hyperpowers/plans/2026-12-10-sdd-todo-list-evals.md` Task 2

# 2026-12-10: todo-sequence skips unparseable transcript lines silently

`readMainTranscript` in `src/check/todo-sequence.ts` drops a jsonl line that fails to parse. A torn last line from a killed session is the expected case and skipping it is right, but a corrupt line in the middle that held a task-list mutation would be lost without a trace. A warning on stderr naming the file and line would make that visible.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-10-sdd-todo-list-design.md`, plan `docs/hyperpowers/plans/2026-12-10-sdd-todo-list-evals.md` Task 2

# 2026-12-10: sdd-todo-list-mirrors-plan pre() checks only the third seed file

`scenarios/sdd-todo-list-mirrors-plan/checks.sh` confirms the seed by testing `3.json` only. setup.sh writes all three files under `set -e`, so a partial seed is not reachable today; checking all three would keep it so if setup changes.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-10-sdd-todo-list-design.md`, plan `docs/hyperpowers/plans/2026-12-10-sdd-todo-list-evals.md` Task 3

# 2026-12-10: sdd-todo-list fixture skeleton's unittest discover exits 5

On Python 3.12 and later, `python3 -m unittest discover -s tests` exits 5 ("NO TESTS RAN") on the `fixtures/sdd-todo-list` skeleton, which has no tests yet; the plan said it passes. The scenario's post-check runs it only after the five tasks add tests, and `sdd-dispatch-guard`'s skeleton behaves the same. A placeholder test, or a note in both fixtures, would remove the surprise for a session's baseline run.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-10-sdd-todo-list-design.md`, plan `docs/hyperpowers/plans/2026-12-10-sdd-todo-list-evals.md` Task 3

# 2026-12-10: todo-list tally aborts on a corrupt verdict.json

`evidence/2026-12-10-sdd-todo-list/tally.py` lets `json.loads` raise on a truncated or corrupt `verdict.json`, so one interrupted run stops the whole tally with a traceback. It never miscounts; reporting that run as void with a reason would let the rest of the tally print.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-10-sdd-todo-list-design.md`, plan `docs/hyperpowers/plans/2026-12-10-sdd-todo-list-evals.md` Task 4

# 2026-12-11: todo-sequence lexer reads << inside (( )) as a heredoc

`sddStateCalls` in `src/check/todo-sequence.ts` registers a heredoc for the `<<` in top-level arithmetic, so `(( n = 1<<2 ))` followed by a call on the next line counts nothing. Inside `$((...))` it is harmless. Controller commands rarely use top-level `((`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review

# 2026-12-11: todo-sequence lexer ends $'...' at an escaped quote

The lexer treats `$'it\'s'` as an ordinary single-quoted word, so the escaped quote closes it and `echo $'it\'s'; scripts/sdd-state start p.md 3` counts nothing. ANSI-C quoting would need its own rule.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review

# 2026-12-11: todo-sequence lexer does not skip a leading >|

`|` after `>` still ends the simple command, so `>|out scripts/sdd-state start p.md 3` counts nothing. A trailing `>| f` is unaffected. Keeping `|` in the word after `>`, as the lexer does for `&`, would fix it.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md` Task 1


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
