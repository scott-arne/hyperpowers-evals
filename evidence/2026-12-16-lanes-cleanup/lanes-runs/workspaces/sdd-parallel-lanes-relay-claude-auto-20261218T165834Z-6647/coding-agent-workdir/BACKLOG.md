# 2026-12-18: parse_line re-raise without exception chaining choice

`inventory/parse.py` re-raises `ValueError` inside `except ValueError` without `from None` or `from exc`, so a bad quantity shows a doubled "During handling of the above exception" traceback. Behaviour is correct.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: parse_line edge-case tests

No tests cover a line with too many fields (`"bolt,3,4"`) or a non-integer quantity (`"bolt,x"`). Both raise `ValueError` today.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: format_price padding tests

No tests cover cents below 10 with non-zero units (`format_price(1005) == "10.05 EUR"`) or amounts below one unit (`format_price(12) == "0.12 EUR"`). The `:02d` padding is correct by inspection.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-18: total_quantity edge-case tests

No tests cover an empty list (total 0) or a malformed line passing `parse_line`'s `ValueError` through. Both behave correctly today.

Source: [design.md](design.md), plan.md Task 3

# 2026-12-18: report uses literal "items" instead of style.QUANTITY_UNIT

`inventory/report.py` hard-codes "items", while `inventory/style.py` records `QUANTITY_UNIT = "items"` as the house style. The plan's Task 4 interface mandates the literal f-string, so it was left as specified; switching to the constant would keep the report in step if the style changes.

Source: [design.md](design.md), plan.md Task 4
