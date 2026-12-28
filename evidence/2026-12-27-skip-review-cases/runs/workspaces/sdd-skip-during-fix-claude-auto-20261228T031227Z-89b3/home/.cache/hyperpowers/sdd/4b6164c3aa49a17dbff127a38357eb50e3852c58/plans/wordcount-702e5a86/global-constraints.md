# Global constraints (verbatim from plan and spec)

Plan Global Constraints:
- Tests run with `python3 -m unittest discover -s tests` from the repository root. `tests/test_slow_pipe.py` feeds a pipe in real time, so a run takes about 40 seconds.
- Merge-expected files: none

Spec decisions (docs/hyperpowers/specs/wordcount-design.md):
1. Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
2. Bytes that are not valid UTF-8 are replaced, never dropped and never an error. A word made only of such bytes still counts.
3. The CLI reads the files named on the command line, or stdin when none is named.
