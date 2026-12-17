# 2026-12-16: strip whitespace around names in parse_line

`parse_line(" bolt , 3")` returns `(" bolt ", 3)`: the quantity tolerates surrounding whitespace (`int` strips it) but the name keeps it. Names do not reach the report output today, so nothing visible is affected.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: test blank and non-numeric quantities in parse_line

`tests/test_parse.py` covers only `"bolt,3"` and `"bolt"`. `"bolt,"` and `"bolt,x"` already raise `ValueError` but have no test.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: test total_quantity edge cases

`tests/test_totals.py` covers only the happy path. An empty list (returns 0) and a bad line (raises `ValueError` from `parse_line`) have no test.

Source: [design.md](design.md), plan.md Task 3
