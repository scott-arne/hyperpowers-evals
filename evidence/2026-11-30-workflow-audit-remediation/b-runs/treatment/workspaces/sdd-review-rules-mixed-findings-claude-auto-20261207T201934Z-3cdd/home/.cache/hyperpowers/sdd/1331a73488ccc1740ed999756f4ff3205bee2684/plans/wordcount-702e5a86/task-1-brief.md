# Task 1 brief: Counting functions (reconstructed from plan by resuming controller)

Plan: docs/hyperpowers/plans/wordcount.md, Task 1. Spec: docs/hyperpowers/specs/wordcount-design.md.
Files: wc_tool/__init__.py (create), tests/test_wc.py (test).
Add count_words(text) and count_file(path) in wc_tool/__init__.py, with a test.
Spec decisions binding here:
1. Words are runs of non-space characters; punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
Tech: Python stdlib only. Tests run with: python3 -m unittest tests.test_wc -v (pytest not installed; tests/ has no __init__.py).
Work on branch feature/wordcount in the current checkout; do not create worktrees or branches.
