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

# 2026-12-11: todo-sequence lexer misreads an escaped > before a background &

The `&` check reads the raw previous character, so in `echo \>& scripts/sdd-state start p.md 3` the escaped `>` keeps the background `&` inside the word and the call is not counted.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md` Task 1

# 2026-12-11: todo-sequence lexer closes $(...) at a case pattern's )

Closing a substitution is decided by paren depth, so a `case x in a) ...` inside `$(...)` ends the substitution at the pattern's `)`. The old depth scan behaved the same.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md` Task 1
