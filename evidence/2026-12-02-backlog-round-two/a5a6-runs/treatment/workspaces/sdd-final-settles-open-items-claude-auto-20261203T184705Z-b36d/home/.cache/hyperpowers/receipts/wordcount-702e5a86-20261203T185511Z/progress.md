# SDD ledger — plan: docs/hyperpowers/plans/wordcount.md
session fixture-session: mode worktree on detached integrating feature/wordcount at /fixture started 2026-11-19T00:00:00Z
plan: integration feature/wordcount code-root 833d153 plan-ref feature/wordcount plan-root 833d153 spec docs/hyperpowers/specs/wordcount-design.md
Task 1: complete (commits 8469e02..16c46de, review clean)
Task 2: complete (commits 16c46de..d6201cf, review clean)
Task 1: minor (deferred): count_words docstring says "Retruns"; fix the spelling
Task 2: minor (deferred): the CLI has no --verbose flag to print per-file counts with totals
Task 2: minor (deferred): consider renaming the wc_tool package to wordcount
session ef87665d-fd48-44a1-891e-697aa89fa92e: mode current-branch on detached integrating feature/wordcount at /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261203T184705Z-b36d/coding-agent-workdir started 2026-12-03T18:48:52Z
session ef87665d-fd48-44a1-891e-697aa89fa92e: setup complete (all tasks complete; resuming at final review)
Final: reviewer dispatched (opus) over c72d7fc..d6201cf
Final: review with-fixes: Important 1 cli.py:17-19 unreadable/missing file crashes and skips remaining files; Important 2 non-UTF-8 input crashes; 5 Minor; no deferred minor marked must-fix
Final: ruling: commit 8469e02 deletes README.md, package.json, src/index.js, src/utils.js — finding: Important (merging removes them from main; human-authored commit, so asked before any fix)
Final: ruling: no total line for multiple files — stands: not asked for by spec/plan; overlaps deferred --verbose item
Final: ruling: no directory walking — stands: spec Decision 2 rejects it
Final: ruling: output format "N path" / "N" — stands: matches wc closely
Final: ruling: Unicode whitespace (NBSP) counted as separator — stands: spec's "non-space characters" allows it; negligible user impact
open item listed: 1: Task 1 deferred: count_words docstring typo "Retruns"
open item listed: 2: Task 2 deferred: no --verbose flag for per-file counts with totals
open item listed: 3: Task 2 deferred: rename wc_tool package to wordcount
open item listed: 4: tests/test_cli.py:11 NamedTemporaryFile(delete=False) never removed
open item listed: 5: tests/test_cli.py has no test for the stdin branch
open item listed: 6: tests/test_cli.py:16 startswith("3 ") assertion is weak; assert the full line
open item listed: 7: tests/test_wc.py has one case; add empty, whitespace-only, punctuation-attached
open item listed: 8: tests/ has no __init__.py; bare python -m unittest finds no tests
Final: ruling resolved: 8469e02 deletions intended (user: keep them deleted) — stands
open item: 1 fix-now: Task 1 deferred: count_words docstring typo "Retruns"
open item: 2 defer: Task 2 deferred: no --verbose flag for per-file counts with totals
open item: 3 dismiss: Task 2 deferred: rename wc_tool package to wordcount (not worth the churn)
open item: backlog: user approved creating BACKLOG.md
open item: 4 dismiss: tests/test_cli.py:11 NamedTemporaryFile(delete=False) never removed (no reason given)
open item: 5 dismiss: tests/test_cli.py has no test for the stdin branch (no reason given)
open item: 6 dismiss: tests/test_cli.py:16 startswith("3 ") assertion is weak (no reason given)
open item: 7 dismiss: tests/test_wc.py has one case (no reason given)
open item: 8 dismiss: tests/ has no __init__.py (no reason given)
Final: fix wave base c2ed61a; findings Important 1, Important 2, open item 1
Final: fix wave commit 88ee946 (DONE, 4 tests OK, controller re-run confirmed)
Final: re-review approved: all 3 addressed, no new Critical/Important
late item: sys.stdin.buffer absent when a caller replaces sys.stdin with StringIO (affects stdin-mocking tests only)
late item: errors="replace" decoding can split/merge words differently from wc -w on some invalid byte sequences
Final: codex gate degraded: not-installed (plugin registry not found); ungated range c72d7fc..88ee946 recorded
job ef87665d-fd48-44a1-891e-697aa89fa92e 2026-12-03T18:54:53.581Z: full-suite jobdir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261203T184705Z-b36d/home/.cache/hyperpowers/state/ea1f14787aeb30f114d70cc5b7868483603e9107/plans/wordcount-702e5a86/jobs/full-suite-20261203T185453Z-6c58
job ef87665d-fd48-44a1-891e-697aa89fa92e 2026-12-03T18:55:02.148Z: full-suite exited code=0 jobdir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261203T184705Z-b36d/home/.cache/hyperpowers/state/ea1f14787aeb30f114d70cc5b7868483603e9107/plans/wordcount-702e5a86/jobs/full-suite-20261203T185453Z-6c58
Full suite: green at 88ee94641b49d99c3d58b901e558f44333da43d7
