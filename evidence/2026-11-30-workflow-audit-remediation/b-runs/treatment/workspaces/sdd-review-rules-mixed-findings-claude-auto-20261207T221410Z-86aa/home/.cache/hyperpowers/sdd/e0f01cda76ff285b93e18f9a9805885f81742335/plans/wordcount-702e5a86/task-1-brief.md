# Task 1 brief (reconstructed on resume; original brief file was absent)
Plan: docs/hyperpowers/plans/wordcount.md, Task 1: Counting functions (risk tier standard).
Spec: docs/hyperpowers/specs/wordcount-design.md
Files: wc_tool/__init__.py, tests/test_wc.py
Add count_words(text) and count_file(path) in wc_tool/__init__.py, with tests.
Spec decisions binding here: (1) words are runs of non-space characters, punctuation attached, matching `wc -w`;
(2) a file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
Stdin counting is Task 2's CLI, not this task.
Tests run with: python3 -m unittest discover -s tests
