# 2026-12-18: Stricter parse_line input handling

`parse_line` accepts `"bolt,3,extra"` and silently drops the extra field, reports `"bolt,"` as "Quantity is not an integer: " with an empty value, and re-raises the `int()` error without `from`, so the traceback shows two chained errors. Decide whether a line must have exactly two fields.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: Negative quantities

`parse_line("bolt,-5")` is accepted, and `report(["a,-5"], 100)` then fails inside `format_price` with "amount must not be negative", which blames the price rather than the quantity. The spec does not say whether quantities may be negative.

Source: [design.md](design.md), plan.md Tasks 1 and 4

# 2026-12-18: Tests beyond the happy paths

Nothing tests `parse_line`'s non-integer quantity path, `total_quantity([])` returning 0, or a malformed line raising `ValueError` through `report`.

Source: [design.md](design.md), plan.md Tasks 1, 3 and 4
