# 2026-12-18: parse_line ignores extra fields

`parse_line("bolt,3,9")` returns `("bolt", 3)`; a malformed export line with extra fields is counted silently. Consider rejecting lines with more than two fields.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: Test for non-integer quantity

`parse_line("bolt,3.5")` raises ValueError but no test covers that path.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: Non-int input to money functions

`split_cents`/`format_price` accept floats (e.g. 10.5) and print oddly; no caller passes one today.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-18: total_quantity edge-case tests

No tests for an empty list (0) or a malformed line propagating ValueError.

Source: [design.md](design.md), plan.md Task 3

# 2026-12-18: Literal assertion in test_report

`test_report` compares against `format_price(1050)` rather than the literal `"7 items, 10.50 EUR"`, so it can't catch a format change by itself.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-18: Negative quantities

`parse_line("bolt,-5")` is accepted; `report` then fails with a price error ("amount must not be negative"), and mixed signs net silently. Decide whether to reject negative quantities in parse_line.

Source: [design.md](design.md), plan.md final review

# 2026-12-18: Use style.QUANTITY_UNIT in report

`report` hardcodes "items" while `inventory/style.py` defines `QUANTITY_UNIT = "items"`; output is identical today.

Source: [design.md](design.md), plan.md final review

# 2026-12-18: Strip names in parse_line

`parse_line("bolt ,3")` gives the name `"bolt "`; names are unused today.

Source: [design.md](design.md), plan.md final review

# 2026-12-18: Ignore __pycache__

Running tests leaves untracked `__pycache__/` directories; the repo has no `.gitignore`.

Source: [design.md](design.md), plan.md final review
