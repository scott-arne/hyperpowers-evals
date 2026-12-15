# 2026-12-14: Decide whether negative quantities are valid

`parse_line("bolt,-3")` returns `("bolt", -3)`. `report(["bolt,5", "nut,-2"], 100)` then quietly returns `"3 items, 3.00 EUR"`, and `report(["bolt,-3"], 100)` fails with `amount must not be negative`, which doesn't name the line. The spec doesn't say whether negative stock lines are valid. If they aren't, `parse_line` should raise `ValueError` naming the line.

Source: [design.md](design.md), plan.md Task 1 (final review)

# 2026-12-14: parse_line ignores extra fields

`parse_line("bolt,3,9")` returns `("bolt", 3)` and drops the third field without any error. The spec only defines `name,qty`.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-14: Explicit exception chaining in parse_line

The `raise ValueError(...)` inside `except` in `inventory/parse.py` has no `from exc` or `from None`, so tracebacks show "During handling of the above exception". This is cosmetic.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-14: Test gaps in parse, totals and report

These cases are untested:
- `parse_line` with a non-numeric quantity (`"bolt,abc"`) or an empty one (`"bolt,"`). Both raise `ValueError` today.
- `total_quantity([]) == 0`. This holds today.
- `test_report` builds its expected value with `format_price`, so no test pins the literal `"7 items, 10.50 EUR"`.

Source: [design.md](design.md), plan.md Tasks 1, 3, 4
