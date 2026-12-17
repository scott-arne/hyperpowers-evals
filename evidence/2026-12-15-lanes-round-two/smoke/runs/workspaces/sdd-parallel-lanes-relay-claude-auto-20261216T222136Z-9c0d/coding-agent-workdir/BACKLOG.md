# 2026-12-16: trim whitespace around names in parse_line

`parse_line(" bolt ,3")` returns `(" bolt ", 3)`: the quantity is trimmed by `int()`, the name is not. Nothing uses the name yet; decide whether names should be stripped when a consumer appears.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-16: allow commas in item names

`parse_line("a,b,3")` raises `ValueError` because it splits on every comma. If warehouse exports can contain commas in names, `line.rsplit(",", 1)` would accept them.

Source: [design.md](design.md), plan.md Task 1
