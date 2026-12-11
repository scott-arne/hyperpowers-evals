# 2026-12-10: Test that inner punctuation is kept

`split_words` strips `.,;:!?` only from word ends, so `"don't"` or `"a.b"` keep their inner characters. No test pins this down.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-10: count_lines tests for CRLF input

`count_lines` handles `\r\n` text correctly (a lone `\r` strips to empty), but no test covers CRLF input.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-10: CLI tests for whitespace-only and punctuation-only input

`python3 -m wordtool` is tested only on normal and empty input. Input like `" , . !\n\n"` (expected `0 words, 1 lines`) has no CLI-level test.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-10: Decouple format_report's test from count_lines

`tests/test_report.py` calls `count_lines` in `test_formats_a_counted_line_total`, as plan Task 2 asked, so a `count_lines` bug would also fail the formatter's tests. A pure formatter test needs no sibling module.

Source: [design.md](design.md), plan.md Task 2
