# 2026-12-15: split_words edge-case tests

`tests/test_split.py` does not pin down punctuation on one side only (`"hi,"`, `",hi"`) or inside a word (`"e.g."` → `"e.g"`, `"don't"`). Current behavior is correct; tests would guard against regressions.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-15: count_lines whitespace-only test

`tests/test_lines.py` has no case for text that is only whitespace (e.g. `"   \n\t"` → 0). Current behavior is correct.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-15: non-UTF-8 stdin crashes on Python < 3.15

`python3 -m wordtool` raises `UnicodeDecodeError` with a traceback when stdin is not valid UTF-8 (e.g. a cp1252 chapter) on Python 3.8–3.14 under a UTF-8 locale. Python 3.15+ (UTF-8 mode default) is unaffected. Fix: decode `sys.stdin.buffer.read()` with `errors="replace"`, or print a one-line error and exit non-zero.

Source: [design.md](design.md), plan.md Task 5
