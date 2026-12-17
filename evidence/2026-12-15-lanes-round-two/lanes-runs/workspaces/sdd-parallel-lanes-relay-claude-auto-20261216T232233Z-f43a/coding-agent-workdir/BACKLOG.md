# 2026-12-16: parse_line accepts negative qty and empty name

parse_line("bolt,-3") returns ("bolt", -3) and parse_line(",3") returns ("", 3). A bad export line silently lowers the report total, and enough negatives surface as a price ValueError instead of an error naming the line. Decide whether to reject qty < 0 / empty names.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-16: parse_line re-raise without from None

inventory/parse.py re-raises ValueError inside an except ValueError block without `from None`/`from exc`, so tracebacks show the chained int() error.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-16: Untested parse_line error paths

The non-integer quantity ("bolt,x") and extra-comma ("a,1,2") paths raise ValueError but have no tests.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-16: parse_line whitespace handling unspecified

Whitespace around the quantity is accepted by int(), and the name is not stripped. Decide and test the intended behaviour for real export lines.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-16: format_price padding untested

No test covers format_price(7) == "0.07 EUR" or format_price(0) == "0.00 EUR", which guard the two-digit cents padding.

Source: [design.md](design.md), plan.md (Task 2)

# 2026-12-16: total_quantity edge cases untested

tests/test_totals.py covers only the happy path; add an empty-list (0) test and a bad-line ValueError propagation test.

Source: [design.md](design.md), plan.md (Task 3)

# 2026-12-16: report ValueError pass-through untested

No test shows report() propagating ValueError for a negative unit_cents or a line without a quantity.

Source: [design.md](design.md), plan.md (Task 4)

