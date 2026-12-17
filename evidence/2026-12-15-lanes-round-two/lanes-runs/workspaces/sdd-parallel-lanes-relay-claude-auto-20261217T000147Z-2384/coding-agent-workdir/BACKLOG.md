# 2026-12-16: report should use style.QUANTITY_UNIT

`inventory/report.py` hardcodes "items" in the report line while `inventory/style.py` defines `QUANTITY_UNIT = "items"` as the house style. Changing the unit in style.py would not reach the report.

Source: [design.md](design.md), plan.md Task 4 (final review)

# 2026-12-16: parse_line splits on every comma

`parse_line` splits on every comma: a name containing a comma (`"hex bolt, M6,3"`) raises a confusing ValueError, and extra fields (`"bolt,3,junk"`) are silently dropped. `line.rpartition(",")` would fix both.

Source: [design.md](design.md), plan.md Task 1 (final review)

# 2026-12-16: test gaps in the inventory package

Behavior is correct but untested: parse_line rejecting a non-numeric or empty quantity; total_quantity([]) and ValueError propagation; format_price zero-padding (`format_price(12) == "0.12 EUR"`); report([], n). Also split_cents accepts floats without a type check.

Source: [design.md](design.md), plan.md Tasks 1-4 (per-task and final reviews)
