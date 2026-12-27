# 2026-12-26: parse_line rejects item names containing a comma

`parse_line("bolt, M6,3")` raises `ValueError` although the line has a quantity, because it splits on every comma. Splitting once from the right (`line.rsplit(',', 1)`) would always take the last field as the quantity. Left out because the plan's format is strictly `name,qty`.

Source: [design.md](design.md), plan.md Task 1 (final whole-branch review)

# 2026-12-26: no test for a non-integer quantity

`tests/test_parse.py` has no test for `parse_line("bolt,x")` raising `ValueError`. The code already handles it (`inventory/parse.py`), so only the test is missing.

Source: [design.md](design.md), plan.md Task 1 (final whole-branch review)
