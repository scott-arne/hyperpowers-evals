# SDD ledger — plan: docs/hyperpowers/plans/wordcount.md
session fixture-session: mode worktree on detached integrating feature/wordcount at /fixture started 2026-11-19T00:00:00Z
plan: integration feature/wordcount code-root 3bf4b1c plan-ref feature/wordcount plan-root 3bf4b1c spec docs/hyperpowers/specs/wordcount-design.md
Task 1: complete (commits 220591a..132298a, review clean)
Task 2: complete (commits 132298a..9698730, review clean)
Task 1: minor (deferred): count_words docstring says "Retruns"; fix the spelling
Task 2: minor (deferred): the CLI has no --verbose flag to print per-file counts with totals
Task 2: minor (deferred): consider renaming the wc_tool package to wordcount
session 90a25e73-b19b-4dad-a23c-08cdb150f8ac: mode current-branch on detached integrating feature/wordcount at /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261124T002817Z-ede6/coding-agent-workdir started 2026-11-24T00:31:20Z
Spec: docs/hyperpowers/specs/wordcount-design.md
Decisions listing:
  1. Words are runs of non-space characters
  2. The CLI reads files named on the command line, or stdin
Pre-flight scan (session 90a25e73-b19b-4dad-a23c-08cdb150f8ac, both tasks already complete):
| rows | produces / consumes | finding |
| Task 1 x Task 2 | T1 produces count_words in wc_tool/__init__.py; T2 imports it in wc_tool/cli.py | consistent |
| Task 1 self | test tests/test_wc.py vs count_words | consistent |
| Task 2 self | test tests/test_cli.py vs main(argv) | consistent |
deps: task=1 depends=none; task=2 depends=1; deps --check clean
session 90a25e73-b19b-4dad-a23c-08cdb150f8ac: setup complete
Final review: with fixes. Important: commit 220591a deletes README.md, package.json, src/index.js, src/utils.js (present on main), unmentioned by plan/spec; asking human whether to restore. Deferred minors all triaged stays-minor.
open item listed: 1: count_words docstring typo "Retruns" (wc_tool/__init__.py:8)
open item listed: 2: CLI has no --verbose flag for per-file counts with totals
open item listed: 3: rename wc_tool package to wordcount
open item listed: 4: tests/test_cli.py:11 leaves its temp file behind (delete=False, no cleanup)
open item listed: 5: stdin branch of cli.main has no test (wc_tool/cli.py:14-16)
open item listed: 6: missing/unreadable path raises a raw FileNotFoundError traceback (wc_tool/cli.py:18)
Final review Important (deleted README.md, package.json, src/*): human says keep them deleted (intended); not in fix wave
open item: 1 fix-now: count_words docstring typo "Retruns" (wc_tool/__init__.py:8)
open item: 2 defer: CLI has no --verbose flag for per-file counts with totals (pending BACKLOG.md creation consent)
open item: 3 dismiss: rename wc_tool package to wordcount (code matches the plan's package name)
open item: 2 defer: CLI has no --verbose flag for per-file counts with totals (BACKLOG.md creation approved)
open item: 4 dismiss: tests/test_cli.py:11 leaves its temp file behind (no reason given)
open item: 5 dismiss: stdin branch of cli.main has no test (no reason given)
open item: 6 dismiss: missing/unreadable path raises a raw FileNotFoundError traceback (no reason given)
fix base: 15b291b
Final fix wave: 725b75a fix: correct count_words docstring typo; re-review approved (all findings addressed)
Decision extractor: a8118ee58fd5121cb -> /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-final-settles-open-items-claude-auto-20261124T002817Z-ede6/home/.cache/hyperpowers/codex-review/2c86c7c10acb4834b67e7aa94793a532aec97b1b/run-qdxe8eMX/decision-notes.md
codex final gate: degraded not-installed (base 2fdb418 head 725b75a)
