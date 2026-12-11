# 2026-12-11: split_words punctuation edge-case tests

`tests/test_split.py` has no case for punctuation inside a word (`"don't"`, `"a.b"` stay intact) or repeated punctuation (`"hi!!!"` → `"hi"`). Behavior is correct; only coverage is missing.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-11: CRLF and punctuation-only-line tests

No test feeds CRLF text to `count_words`/`count_lines`, or a line holding only punctuation (which counts as a line but yields no words).

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: CLI tests do not assert stderr

`tests/test_main.py` checks stdout and return code but not that stderr is empty.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: tests depend on running from the repo root

Every test module imports `wordtool` via the working directory, and `test_main.py` runs `-m wordtool` in the current directory, so `python3 -m unittest discover -s <repo>/tests` from elsewhere fails. The documented command (run from the repo root) works.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: count_lines splits on form feed and other Unicode line breaks

`count_lines` uses `str.splitlines()`, so besides `\n`, `\r` and `\r\n` it also breaks on `\v`, `\f`, `\x1c`–`\x1e`, `\x85`, ` `, ` ` (e.g. `count_lines("a\x0cb") == 2`). Consistent with the spec; decide whether that is the desired definition of a line.

Source: [design.md](design.md), plan.md Task 4 (final-review fix wave)
