# 2026-12-18: parse_line edge-case tests

`tests/test_parse.py` has no test for a line with an empty quantity (`"bolt,"`) or a non-numeric one (`"bolt,x"`). Both already raise `ValueError`; the tests would lock that in.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: total_quantity empty-list test

`tests/test_totals.py` has no test that `total_quantity([])` returns 0. The behaviour is correct today.

Source: [design.md](design.md), plan.md Task 3

# 2026-12-18: zero-quantity report test

`tests/test_report.py` has no case for an empty stock list (`report([], 150)` gives `"0 items, 0.00 EUR"`). The behaviour is correct today.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-18: negative quantities in parse_line

`parse_line("bolt,-3")` returns `("bolt", -3)`. A negative total then fails inside `format_price` with "amount must not be negative", which points at the price rather than the bad line, and mixed lines such as `["a,5", "b,-2"]` silently total 3. Decide whether negative lines (stock adjustments) are valid; if not, reject them in `parse_line`.

Source: [design.md](design.md), plan.md Task 1
