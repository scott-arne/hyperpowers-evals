# 2026-12-11: replay's fixture-head record can be overwritten by an agent process that outlives the run

The runner writes `<runDir>/fixture-head` from memory after the Gauntlet drive ends, but a process the Coding-Agent started in the background can outlive the run, wait for the record and replace it, and `replay-post-checks` then trusts the forged id. Live verdicts are unaffected, since they read `QUORUM_FIXTURE_HEAD` from the runner. Finding and killing such processes by an environment marker is unsound on macOS: system binaries such as `/bin/sh` hide their environment from `ps -E` (measured on macOS 26.7.3), and a daemonized or setsid process has no ancestry left to follow. The fix is OS-level write denial of the record (`sandbox-exec` on macOS, Landlock or bwrap on Linux), which conflicts with agents that start their own sandbox and needs its own design. A ready RED test is saved as `evidence/2026-12-11-small-defects-round/wave5-detached-forge-test.patch` in this repository.

Design project: needs its own spec (OS-level write denial conflicts with agents that start their own sandbox).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final Codex gate round 3

# 2026-12-21: todo-sequence lexer edge cases left after the backlog sweep

`src/check/todo-sequence.ts` still misreads some rare shell shapes, all failing closed or over-accepting invalid bash: `((` and `$((` are detected by adjacency alone, so `((cmd)|(cmd))` and `$((cmd) | cmd)` read as arithmetic and a heredoc inside is ignored; `if ((x<<1))` and `while ((...))` are not recognised as arithmetic; `arithPrefix` lets `coproc` and `function` skip one following word unchecked; the extglob group scan tracks no quotes or `$(`, so `@(")")` miscounts; `function f case` is treated as reserved; `globDepth` never resets after a malformed `case y in @(x`. The unclosed-`$((` test (test/todo-sequence.test.ts) compares two lexer outputs only and passes on base.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Tasks 1-2 deferred minors

# 2026-12-21: warnings channel and seed test loose ends

`quorum show` prints an empty `↳ warning:` when a check's warnings start with a newline (render.ts takes the first line, not the first non-empty one). No end-to-end test runs a passing check with multi-line stderr through runPhase, compose, verdict.json and `quorum show`. The seed pre-check test never removes its mkdtemp HOME and workdir (test/scenario-sdd-todo-list-seeds.test.ts). Separately, `command-succeeds` treats a signal-killed command (`status === null`) as exit 0 (pre-existing).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Tasks 3-4 deferred minors and the final review

# 2026-12-21: later-bar report counter: shapes it still cannot see

`src/check/lane-sequence.ts` reads report appends statically, so some shapes stay outside it: non-redirect writers (`sed -i`, `perl -i`, `dd`, `cp`/`mv` over a variable path) and report text built across calls; `<>` read-write redirection to the ledger; allowlisted programs that signal the subshell (`node -e 'process.kill(process.ppid)'`, `/bin/kill $BASHPID`, git aliases, awk `system()`); zsh brace-less subscripts that do math (`"$X[1/0]"`); `SAFE_ARITHMETIC` constants that fail (`$((1+))`, `$((08))` in bash); `FAILING_ASSIGNMENTS` missing zsh specials (`builtins=`, `reswords=`, `options=`) and `printf -v UID`; `POSIXLY_CORRECT=1` switching bash to posix mode; the zsh numeric-range glob `x<1-9>` tokenized as redirections. `LEDGER_WORD` duplicates `LEDGER_APPEND`'s target pattern. A Task 6 hand-off asked that the continued/continues checks stay on raw lines after continuation joining; confirm it held.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Tasks 6 and 8 deferred minors

# 2026-12-21: UI fixture clip model corner cases

`src/check/ui-fixture-page.js`: clip-path is walked through `clipParent`, so an absolute menu whose containing block lies above a clip-path ancestor escapes it (collect clip-path along the plain parentElement chain); the clip-path comment says "(at most) the border box", wrong for a margin-box reference box, and `inset(100%)` or `circle(0)` on a wrapper is not seen as fully clipped; `contain: paint` on `html` is ignored; a `display: contents` ancestor's own position still steers `clipParent` (return `flatParent(el)` for a boxless element).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 9 deferred minors

# 2026-12-21: check-ui-fixture CLI test gaps and messages

A symlinked `styles/` directory, a symlinked root and a dangling tokens link are traced correct but untested; the no-result fake-Chrome test asserts only exit 127, not the message; a link removed between `existsSync` and `resolveInsideRoot` reports "points outside --root" instead of "missing"; off macOS the re-resolve/stat window in `readInsideRoot` remains (documented; the supported setup is one macOS host).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 10 deferred minors

# 2026-12-21: SIGINT cleanup can run while the Coding-Agent is live

The runner's SIGINT handler starts Codex-secret cleanup without stopping Gauntlet's tmux server for non-agy agents, so the agent may still be running at teardown. That is the documented check-to-rename window in `src/runner/index.ts`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 12 deferred minor
