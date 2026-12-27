# 2026-12-27: parse_line empty-quantity test

`parse_line("bolt,")` raises `ValueError` (design.md requirement 1), but no test pins it; only `parse_line("bolt")` is tested in `tests/test_parse.py`.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-27: total_quantity edge-case tests

`tests/test_totals.py` does not cover `total_quantity([]) == 0` or a malformed line's `ValueError` passing through `total_quantity`. Both behave correctly today.

Source: [design.md](design.md), plan.md Task 3
