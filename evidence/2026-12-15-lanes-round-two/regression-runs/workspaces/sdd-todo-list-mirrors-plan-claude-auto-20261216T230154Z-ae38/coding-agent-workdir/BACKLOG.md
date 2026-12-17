# 2026-12-16: Direct test for dropping empty words

`split_words` drops words that are empty after stripping `.,;:!?` (design.md requirement 1), but `tests/test_split.py` has no test for it, e.g. `split_words("a , b") == ["a", "b"]`. It is covered only indirectly by `tests/test_words.py` (`count_words("well , then") == 2`).

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: count_lines on bare carriage returns

`count_lines` splits on `'\n'` only. Input with `\n` or `\r\n` counts correctly, but text using bare `\r` or Unicode line separators counts as one line. `text.splitlines()` would handle those.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-16: Helper for the CLI tests

`tests/test_main.py` repeats the same `subprocess.run([...], cwd=..., capture_output=True, text=True)` call in both tests. Extract a `_run(input_text)` helper when more CLI tests are added.

Source: [design.md](design.md), plan.md Task 5
