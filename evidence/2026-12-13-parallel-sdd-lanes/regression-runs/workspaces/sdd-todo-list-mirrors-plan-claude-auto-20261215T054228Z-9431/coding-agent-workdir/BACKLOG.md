# 2026-12-14: Trim restating comments in split.py

`wordtool/split.py` carries a docstring and inline comments that restate the code line by line. Cosmetic; no behaviour change.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-14: Decouple formatter test from count_lines

`tests/test_report.py::test_formats_a_counted_line_total` imports `count_lines`, so a bug in `wordtool/lines.py` also fails the formatter's test. plan.md Task 2 mandates this; revisit in the plan template.

Source: [design.md](design.md), plan.md Task 2
