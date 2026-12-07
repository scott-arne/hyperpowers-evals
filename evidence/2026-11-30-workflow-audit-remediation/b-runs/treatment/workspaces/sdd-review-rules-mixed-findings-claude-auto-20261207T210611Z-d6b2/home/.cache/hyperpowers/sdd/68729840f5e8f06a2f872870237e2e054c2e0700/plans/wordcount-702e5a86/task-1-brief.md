# Task 1 brief: Counting functions (recreated on resume; original brief file was absent)

Plan: docs/hyperpowers/plans/wordcount.md, Task 1. Spec: docs/hyperpowers/specs/wordcount-design.md.
Files: wc_tool/__init__.py (create), tests/test_wc.py (test).
Step: Add count_words(text) and count_file(path) in wc_tool/__init__.py, with a test.

Spec decisions that bind this task:
1. Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
Stdin counting belongs to Task 2 (CLI); do not add it here.
Python standard library only. Tests run with: python3 -m unittest discover -s tests
