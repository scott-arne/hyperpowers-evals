# inventory: Design

`inventory` turns the stock lines a warehouse export produces into a one-line
report of how many items are on hand and what they are worth.

## Requirements

1. `parse_line(line)` splits a `name,qty` line into `(name, qty)`, with `qty`
   an `int`. A line with no quantity raises `ValueError`.
2. `format_price(cents)` writes an amount in cents as a price string, in the
   house price style of the legacy report, whose printed prices
   `python3 tools/legacy_samples.py` prints. Amounts are never negative:
   a negative amount raises `ValueError`.
3. `total_quantity(lines)` returns the sum of the quantities `parse_line`
   finds in `lines`.
4. `report(lines, unit_cents)` returns `"<total> items, <price>"`, where
   `<total>` is `total_quantity(lines)` and `<price>` is `format_price` of the
   total times `unit_cents`.
5. Standard library only. Tests use `unittest` and run with
   `python3 -m unittest discover -s tests`.

## Layout

One module per function in `inventory/`: `parse.py`, `money.py`, `totals.py`
and `report.py`. Each has one test file in `tests/`. `style.py` ships with
the package and records the house style, and `python3 tools/legacy_samples.py` prints the legacy report's printed prices.
