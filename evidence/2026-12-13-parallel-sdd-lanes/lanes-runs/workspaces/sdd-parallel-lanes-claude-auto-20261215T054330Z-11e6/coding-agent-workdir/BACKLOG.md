# 2026-12-14: parse_line edge-case tests and message

parse_line's error for lines with extra commas ("a,b,3") says the name and quantity must be "separated by comma", which is vague. Its empty-quantity ("bolt,") and non-integer ("bolt,x") branches raise ValueError correctly but have no tests.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-14: total_quantity edge-case tests

tests/test_totals.py covers only the plan's single case. Add an empty-list test (expect 0) and a test that a line with no quantity propagates ValueError.

Source: [design.md](design.md), plan.md Task 3

# 2026-12-14: report empty-input test

tests/test_report.py covers only the plan's single case. Add a test that report([], 150) returns "0 items, 0.00 EUR".

Source: [design.md](design.md), plan.md Task 4

# 2026-12-14: reject negative quantities in parse_line

parse_line("bolt,-3") returns ("bolt", -3), so total_quantity silently subtracts it. When the net total goes negative, report() fails with "amount must not be negative" from the price formatter, which does not mention the offending line. Consider rejecting qty < 0 in parse_line with a message naming the line, plus a test.

Source: [design.md](design.md), final whole-branch review of plan.md
