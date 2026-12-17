# 2026-12-16: Edge-case tests for the inventory package

Behaviour is correct today but not covered by tests: `parse_line("bolt,x")` raising `ValueError`, `report([], 150)` returning `"0 items, 0.00 EUR"`, and `format_price(7)` returning `"0.07 EUR"` (guards the two-digit cents padding).

Source: [design.md](design.md), plan.md (final whole-branch review)
