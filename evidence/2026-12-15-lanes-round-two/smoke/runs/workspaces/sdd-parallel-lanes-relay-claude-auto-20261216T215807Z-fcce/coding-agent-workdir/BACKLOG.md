# 2026-12-16: parse_line edge-case tests

Add tests pinning parse_line behaviour for "bolt," (ValueError), " 3" quantities with whitespace (parsed), and "a,b,3" (ValueError). Current code handles them; they are untested.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: format_price sub-10-cent test

Add format_price(7) == "0.07 EUR" to tests/test_money.py to guard the two-digit cents padding.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-16: total_quantity empty and malformed input tests

Add tests that total_quantity([]) == 0 and that a malformed line raises ValueError through parse_line.

Source: [design.md](design.md), plan.md Task 3

# 2026-12-16: report empty-lines test

Add a test that report([], 150) == "0 items, 0.00 EUR".

Source: [design.md](design.md), plan.md Task 4
