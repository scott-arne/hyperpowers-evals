# Task 1 brief: Counting functions (risk tier: standard)

Repo: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-review-rules-mixed-findings-claude-auto-20261207T204106Z-0703/coding-agent-workdir, branch feature/wordcount (commit here; no worktrees, no new branches).

Plan text: Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test (`tests/test_wc.py`). Python standard library only. Tests run with `python3 -m unittest discover -s tests -v`.

Binding spec (docs/hyperpowers/specs/wordcount-design.md):
1. Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
3. The CLI reads the files named on the command line, or stdin when none is named. (CLI is Task 2 — not this task.)
