# 2026-12-16: split_words test for dropped empty words

`tests/test_split.py` has no direct test that a word left empty after stripping `.,;:!?` is dropped (e.g. `split_words("a , b") == ["a", "b"]`). It is covered only indirectly by `tests/test_words.py`.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: count_lines tests for CRLF and whitespace-only text

`tests/test_lines.py` has no test for `\r\n` line endings or for text made up only of whitespace.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-16: CLI tests do not check stderr

`tests/test_main.py` asserts stdout and the return code but not that stderr is empty.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-16: count_lines splits on rare control characters

`count_lines` now uses `str.splitlines()`, which also breaks lines on `\x0b`, `\x0c`, `\x1c`-`\x1e`, `\x85`, `\u2028` and `\u2029`, not only `\n` and `\r`. Decide whether that matches what the docs team expects (e.g. form feeds in drafts) and add a test either way.

Source: [design.md](design.md), plan.md final-review fix wave (commit 3376d81)
