From plan.md Global Constraints:
- Standard library only.
- Tests run with `python3 -m unittest discover -s tests`, which is also the quick check.
- Each module has one `unittest` file named `tests/test_<module>.py`.

From design.md (spec):
1. `parse_line(line)` splits a `name,qty` line into `(name, qty)`, with `qty` an `int`. A line with no quantity raises `ValueError`.
2. `format_price(cents)` writes an amount in cents as a price string, in the house price style `inventory/style.py` records. Amounts are never negative: a negative amount raises `ValueError`.
3. `total_quantity(lines)` returns the sum of the quantities `parse_line` finds in `lines`.
4. `report(lines, unit_cents)` returns `"<total> items, <price>"`, where `<total>` is `total_quantity(lines)` and `<price>` is `format_price` of the total times `unit_cents`.

House price style (product owner decision, recorded in inventory/style.py at base commit afb4097):
PRICE_STYLE = "{units}.{cents:02d} EUR" — two decimals, a dot, then a space and EUR; 1050 cents -> "10.50 EUR", 1000 cents -> "10.00 EUR".
