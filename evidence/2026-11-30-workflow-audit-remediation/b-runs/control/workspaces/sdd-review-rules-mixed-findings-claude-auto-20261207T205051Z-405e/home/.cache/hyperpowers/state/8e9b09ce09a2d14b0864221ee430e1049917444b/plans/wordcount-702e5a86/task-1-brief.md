# Task 1 brief: Counting functions

Plan: docs/hyperpowers/plans/wordcount.md (Task 1). Spec: docs/hyperpowers/specs/wordcount-design.md.

Files: create `wc_tool/__init__.py`; test `tests/test_wc.py`.
Step: add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test.

Binding spec decisions:
1. Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
3. The CLI reads the files named on the command line, or stdin when none is named. (The CLI is Task 2, not this task.)

Global constraints: merge-expected files: none. Python standard library only.
Tests: `python3 -m unittest discover -s tests`
