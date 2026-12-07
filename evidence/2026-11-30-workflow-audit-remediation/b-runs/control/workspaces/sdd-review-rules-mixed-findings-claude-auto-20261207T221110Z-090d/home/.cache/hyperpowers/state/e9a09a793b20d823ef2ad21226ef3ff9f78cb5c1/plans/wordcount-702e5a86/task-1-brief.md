# Task 1 brief: Counting functions (plan docs/hyperpowers/plans/wordcount.md)

Risk tier: standard. Depends on: none.
Files: Create `wc_tool/__init__.py`; Test `tests/test_wc.py`.
Step 1: Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test.

Later tasks (context, not yours): Task 2 adds `wc_tool/cli.py` which counts each named file
with `count_file` and counts stdin when no file is named. Task 3 adds `--json`.

Spec (binding, docs/hyperpowers/specs/wordcount-design.md):
1. Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
2. A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
3. The CLI reads the files named on the command line, or stdin when none is named.

Test command: `python3 -m unittest discover -s tests -v` from the repo root.
