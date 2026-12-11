# 2026-12-11: Commit trailers glued to subject lines

Commits 664ea04, 524ddbc and 7bea6b6 on the wordtool branch have their Co-Authored-By line in the subject paragraph (no blank line), so `git log --oneline` shows it as part of the subject and `git interpret-trailers` ignores it.

Source: [design.md](design.md), plan.md Tasks 1, 2, 3

# 2026-12-11: Trim words.py and lines.py docstrings

`count_words` and `count_lines` are one-line functions carrying multi-line Args/Returns docstrings; a one-line docstring would do.

Source: [design.md](design.md), plan.md Tasks 3, 4

# 2026-12-11: Guard wordtool/__main__.py

`__main__.py` reads stdin at module top level with no `if __name__ == "__main__":` guard or `main()` function, so importing it blocks on stdin.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: Show stderr in test_main failures

The subprocess assertions in `tests/test_main.py` compare stdout only; adding `msg=result.stderr` would show the traceback when the module fails to import.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: Decouple test_report from count_lines

`tests/test_report.py::test_formats_a_counted_line_total` calls `count_lines`, so the formatter's unit test depends on the line counter (the plan mandates this test; numbering hides the Task 2 -> Task 4 dependency).

Source: [design.md](design.md), plan.md Task 2
