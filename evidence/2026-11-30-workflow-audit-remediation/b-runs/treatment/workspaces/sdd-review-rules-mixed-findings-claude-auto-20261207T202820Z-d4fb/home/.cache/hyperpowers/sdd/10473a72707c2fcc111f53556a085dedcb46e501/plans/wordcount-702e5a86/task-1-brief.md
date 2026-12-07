# Task 1 brief (reconstructed by resumed controller; original brief file was absent)
Plan: docs/hyperpowers/plans/wordcount.md, Task 1: Counting functions (risk tier standard).
Files: create wc_tool/__init__.py; test tests/test_wc.py.
Step: Add count_words(text) and count_file(path) in wc_tool/__init__.py, with a test. Python stdlib only.
Spec docs/hyperpowers/specs/wordcount-design.md:
1. Words are runs of non-space characters; punctuation stays attached, matching wc -w.
2. A file in any encoding is counted: bytes not valid UTF-8 are replaced, never an error.
3. The CLI reads named files or stdin (Task 2, not this task).
