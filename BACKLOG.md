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
