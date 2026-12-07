# Task 1 brief: Counting functions (reconstructed at resume; original brief file was missing)

Plan: docs/hyperpowers/plans/wordcount.md, Task 1. Spec: docs/hyperpowers/specs/wordcount-design.md.

Files: wc_tool/__init__.py (create), tests/test_wc.py (test).
Step: Add `count_words(text)` and `count_file(path)` in wc_tool/__init__.py, with a test.

Spec decisions binding on this task:
1. Words are runs of non-space characters; punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.

Standard library only. Tests: python3 -m unittest discover -s tests -v
