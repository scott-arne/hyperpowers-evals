# 2026-12-11: split_words punctuation edge-case tests

`tests/test_split.py` has no case for a punctuation-only token such as `"?!"` (expected `[]`) or interior punctuation such as `"e.g."` (expected `["e.g"]`). Behaviour is correct today; this is test coverage only.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-11: count_lines and bare carriage-return line endings

`count_lines` splits on `\n` only, so text with bare `\r` line endings (classic Mac OS) is counted as fewer lines, and this reaches `python3 -m wordtool`. LF and CRLF input count correctly. `str.splitlines()` would fix it but also splits on form feeds and some Unicode separators; decide what a "line" is first and add a test in `tests/test_lines.py`.

Source: [design.md](design.md), plan.md Task 4
