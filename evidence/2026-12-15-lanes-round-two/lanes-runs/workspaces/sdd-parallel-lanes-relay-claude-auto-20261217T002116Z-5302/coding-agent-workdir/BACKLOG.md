# 2026-12-16: Literal end-to-end report assertion

`tests/test_report.py` builds its expected value from `format_price(1050)`, so no test checks the whole report against a literal like `"7 items, 10.50 EUR"`. A drift in the price style would not fail this test.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-16: parse_line edge-case tests

`parse_line` behaves sensibly on an empty qty, an extra comma, surrounding whitespace and a non-numeric qty (each raises `ValueError` or parses correctly), but no test pins those cases.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: parse_line message for non-numeric qty

`parse_line("bolt,x")` raises `int()`'s generic `ValueError` message, not a message from the module. It is still a `ValueError`.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: Cents padding tests for format_price

No test pins sub-unit or single-digit cents, such as `format_price(7) == "0.07 EUR"` or `format_price(305) == "3.05 EUR"`. The behaviour is correct today.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-16: format_price non-int input

`format_price`/`split_cents` do not validate the input type: floats already raise `ValueError`, but `True` prints as `"0.01 EUR"`. No caller passes a non-int.

Source: [design.md](design.md), plan.md Task 2

# 2026-12-16: total_quantity edge-case tests

`tests/test_totals.py` covers only the happy path. An empty list (returns 0) and a bad line (raises `ValueError`) are untested.

Source: [design.md](design.md), plan.md Task 3
