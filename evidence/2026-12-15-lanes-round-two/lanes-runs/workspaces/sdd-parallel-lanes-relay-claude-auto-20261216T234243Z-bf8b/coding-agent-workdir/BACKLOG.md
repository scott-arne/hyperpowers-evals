# 2026-12-16: Reject negative quantities in parse_line

`parse_line("bolt,-3")` returns `("bolt", -3)`; `report(["bolt,-3"], 150)` then fails with `ValueError: amount must not be negative` from the price code, which does not name the bad line. Decide whether negative quantities are invalid and, if so, reject them in `parse_line` with a clear message and a test.

Source: [design.md](design.md), plan.md final review

# 2026-12-16: Parser edge-case tests

`tests/test_parse.py` does not cover `"bolt,"` or `"bolt,x"` (both raise `ValueError` today). Names are not stripped or validated, so `",3"` returns `("", 3)` and `" bolt,3"` keeps the space.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: Price formatter edge cases

No `format_price` test below 100 cents (`format_price(7)` gives `"0.07 EUR"`). A float amount passes `split_cents` silently and `format_price(10.5)` fails with a confusing format-code error instead of a clear `ValueError`/`TypeError`.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-16: Totals and report test coverage

`tests/test_totals.py` covers only the happy path (no empty list, no bad line). `tests/test_report.py` builds its expectation from `format_price(1050)`, so it does not pin the literal `"7 items, 10.50 EUR"` end to end.

Source: [design.md](design.md), plan.md Tasks 3 and 4
