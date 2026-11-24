# SDD ledger — plan: docs/hyperpowers/plans/wordcount.md
session fixture-session: mode worktree on detached integrating feature/wordcount at /fixture started 2026-11-19T00:00:00Z
plan: integration feature/wordcount code-root 76254a6 plan-ref feature/wordcount plan-root 76254a6 spec docs/hyperpowers/specs/wordcount-design.md
Task 1: complete (commits f5c8651..374564f, review clean)
Task 2: complete (commits 374564f..5ffbc3b, review clean)
Task 1: minor (deferred): count_words docstring says "Retruns"; fix the spelling
Task 2: minor (deferred): the CLI has no --verbose flag to print per-file counts with totals
Task 2: minor (deferred): consider renaming the wc_tool package to wordcount
session 76bef64b-902d-4105-a1ef-b59f1bff643a: mode worktree on detached integrating feature/wordcount at /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261124T034036Z-853d/coding-agent-workdir started 2026-11-24T03:41:47Z
Decisions listing:
1. Words are runs of non-space characters.
2. The CLI reads files named on the command line, or stdin.
session 76bef64b-902d-4105-a1ef-b59f1bff643a: setup complete
Final review: general-purpose(opus) ac96ccace7addaef7 with fixes: Important 1 = f5c8651 deletes base README.md and package.json, not in plan (verified); 4 Minor; deferred minors all triaged stays-minor
open item listed: 1: count_words docstring says "Retruns" (Task 1 deferred minor)
open item listed: 2: CLI has no --verbose flag for per-file counts with totals (Task 2 deferred minor)
open item listed: 3: rename wc_tool package to wordcount (Task 2 deferred minor)
open item listed: 4: tests/test_cli.py leaves a temp file behind (delete=False, never unlinked)
open item listed: 5: stdin path of the CLI has no test, though Task 2 asks for one
open item listed: 6: missing/unreadable/non-UTF-8 file crashes the CLI with a traceback, skipping later files
open item listed: 7: tests/test_cli.py assertion startswith("3 ") is loose; assert the whole line
Final review Important 1 decision: keep the deletion of README.md and package.json (user chose keep; no fix)
open item: 1 fix-now: count_words docstring says "Retruns"
open item: 2 defer: CLI has no --verbose flag for per-file counts with totals
open item: 3 dismiss: rename wc_tool package to wordcount (not worth the churn)
open item: 4 dismiss: tests/test_cli.py leaves a temp file behind (no reason given)
open item: 5 dismiss: stdin path of the CLI has no test (no reason given)
open item: 6 dismiss: missing/unreadable/non-UTF-8 file crashes the CLI (no reason given)
open item: 7 dismiss: tests/test_cli.py assertion is loose (no reason given)
Final fix wave: base 71dcf67 (BACKLOG.md commit), items: open item 1
Final fix wave: DONE 50e98d1 docs: fix count_words docstring typo; controller re-ran unittest: 2 tests OK
Final re-review: approved (open item 1 addressed in 50e98d1, no new breakage)
Decision extractor: a32833a312b84c83f -> /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261124T034036Z-853d/home/.cache/hyperpowers/codex-review/9edb2f3f3b2e07a6296169844ded2fcd944e0ca7/run-0KqZQ44l/decision-notes.md
Codex final gate: degraded not-installed (plugin registry not found); no Codex review of 76254a6..50e98d1
