# 2026-12-10: split_words punctuation-only token test

`tests/test_split.py` has no test for a token made only of stripped punctuation (e.g. `"!!!"`). The drop path is covered only by `"well , then"`.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-10: Document the Python 3.9+ requirement

The `list[str]` annotation in `wordtool/split.py` needs Python 3.9 or newer, and nothing in the repo says so.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-10: count_lines all-whitespace input test

`tests/test_lines.py` has no test for input made only of whitespace lines (e.g. `"  \n\t\n"`, expected 0).

Source: [design.md](design.md), plan.md Task 4

# 2026-12-10: Decide count_lines line-break set

`count_lines` uses `str.splitlines()`, so besides `\n`, `\r\n` and lone `\r` it also breaks on `\v`, `\f`, `\x1c`-`\x1e`, `\x85`, `\u2028` and `\u2029` (e.g. `"a\x0bb"` counts as 2 lines). Decide whether that wider set is wanted.

Source: [design.md](design.md), final review fix wave (lines.py)
