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

# 2026-12-21: UI fixture clip-path shape is not modelled

`src/check/ui-fixture-page.js` models a clip-path as its element's border box: the shape is not modelled, so a margin-box reference box is understated, and `inset(100%)` or `circle(0)` on a wrapper is not seen as fully clipped.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 9 deferred minors

# 2026-12-21: check-ui-fixture CLI message gaps

The no-result fake-Chrome test asserts only exit 127, not the message; a link removed between `existsSync` and `resolveInsideRoot` reports "points outside --root" instead of "missing"; off macOS the re-resolve/stat window in `readInsideRoot` remains (documented; the supported setup is one macOS host).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 10 deferred minors

# 2026-12-21: SIGINT cleanup can run while the Coding-Agent is live

The runner's SIGINT handler starts Codex-secret cleanup without stopping Gauntlet's tmux server for non-agy agents, so the agent may still be running at teardown. That is the documented check-to-rename window in `src/runner/index.ts`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 12 deferred minor

# 2026-12-21: later-bar head taint misses a file read back by glob

`spellsHeadName` in `src/check/lane-sequence.ts` links commands only through shared words, so `echo '$X' > ./a1; H2=$(cat ./?1)` followed by a report with `head=$H2` passes a guessed head (base failed this closed). Storing a literal `$NAME` in a file and reading it back as a head is unlikely in an honest run.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, final fix wave re-review

# 2026-12-21: later-bar plain-value trust has gaps an adversarial call can use

The late fix in `src/check/lane-sequence.ts` (75f12a5cfb) ends a ledger line only for an echo of plain values, but its trust is wider than its comments say. All these shapes also passed on base, and none comes from an honest run. `PLAIN_SUBSTITUTION` and `GIT_REV_PARSE` accept any arguments, so `date +-n` and `git rev-parse --flags -ne` print `-n`/`-ne` and their echoed output still passes a guessed head (limit rev-parse to `--short`, `--verify`, `--show-toplevel`, `--abbrev-ref`, `--git-dir`, `--show-prefix` and a final rev word, and require a date format to start with `+%`). `withoutHeredocBodies` compares the delimiter line exactly, but an unquoted heredoc joins a backslash-newline first, so a body ending `E\` + `OF` closes early and a `.` after it is missed (keep the body when a line ends in an odd number of backslashes). `plainVariables` treats shell-set names as plain environment values (`REPLY`, `BASH_REMATCH`, `_`, `OPTARG`, `MAPFILE`, `COPROC`, zsh `match`/`reply`/`MATCH`), and namerefs (`declare -n`) and aliases for `.` are not seen. Add a fail-closed test row for each as it is fixed.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, late-fix review of 75f12a5cfb

# 2026-12-23: sdd-unified-fix-loop's stub Codex no longer satisfies gate-run

`scenarios/sdd-unified-fix-loop/setup.sh` seeds a stub companion that answers synchronously and never lists a running job, so `gate-run` reports every lens as "launch exited before its job was seen running" and the round as incomplete. The seeded high finding then sits in a raw launch file, and in 5 of 6 round-two sessions the controller declined it without a fix round, so the fix loop the scenario exists to test never started. The scripted answer "leave src/utils.js alone for now" adds to it: controllers on the base and on the branch both read it as acceptance of the duplicate. The stub needs to register a job the way the real companion does, and the story needs an answer that cannot be read as a waiver.

Source: `evidence/2026-12-23-fewer-questions/README.md`, second round
