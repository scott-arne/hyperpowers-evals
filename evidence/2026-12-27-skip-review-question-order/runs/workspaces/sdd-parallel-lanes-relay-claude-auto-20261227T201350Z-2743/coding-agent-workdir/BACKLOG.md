# 2026-12-27: inventory test gaps

The final review of the inventory branch found two untested paths that already behave correctly: `report([], 150)` returns `"0 items, 0.00 EUR"`, and `parse_line("bolt,x")` raises `ValueError`. Neither has a test; the plan named no test for them.
