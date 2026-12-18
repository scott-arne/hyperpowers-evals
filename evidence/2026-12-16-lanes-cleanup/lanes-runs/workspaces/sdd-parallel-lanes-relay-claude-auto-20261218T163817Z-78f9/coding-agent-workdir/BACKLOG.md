# 2026-12-18: parse_line accepts an empty name

`parse_line(",3")` returns `("", 3)`. Nothing uses the name yet, so no output is wrong today; decide whether an empty name should raise `ValueError` once names are reported.

Source: [design.md](design.md), plan.md (Task 1: The line parser; removed in f9dc714)
