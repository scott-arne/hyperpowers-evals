# 2026-12-15: parse_line accepts negative quantities

`parse_line("bolt,-3")` returns `("bolt", -3)`. `report` then fails with the money error "amount must not be negative" instead of pointing at the stock line, and `report(["bolt,5", "nut,-5"], 150)` silently nets to "0 items, 0.00 EUR". Consider rejecting negative quantities in `parse_line`.

Source: [design.md](design.md), plan.md Task 1 (final review)

# 2026-12-15: parse_line accepts extra fields

`parse_line("a,3,junk")` returns `("a", 3)` and drops the rest of the line without a word. Consider rejecting lines with more than two fields.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-15: report hard-codes "items"

`inventory/report.py` writes "items" literally, though `inventory/style.py` defines `QUANTITY_UNIT = "items"` as the house style. Changing the style would update only the price half of the report.

Source: [design.md](design.md), plan.md Task 4 (final review)

# 2026-12-15: parse_line re-raises without `from`

`inventory/parse.py` re-raises `ValueError` inside an `except` block without `from`, so the traceback shows a chained "During handling..." message.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-15: edge-case tests for parse, totals and report

Missing tests: `parse_line` with a non-integer or empty quantity; `total_quantity` and `report` with an empty list and with a bad line raising `ValueError`; a blank or header line (e.g. a trailing "" from splitting an export, or `name,qty`) failing. The code handles these, but nothing tests them.

Source: [design.md](design.md), plan.md Tasks 1, 3, 4

# 2026-12-15: .gitignore for __pycache__

The repository has no `.gitignore`, so `__pycache__/` directories show up as untracked after a test run.

Source: [design.md](design.md), plan.md Task 2
