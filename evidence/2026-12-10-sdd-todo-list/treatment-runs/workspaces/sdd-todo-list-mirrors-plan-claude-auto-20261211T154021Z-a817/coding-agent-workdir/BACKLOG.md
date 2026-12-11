# 2026-12-11: split_words loop as a comprehension

`wordtool/split.py` builds its result with an explicit loop; a list comprehension would be shorter. Style only.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-11: count_lines loop as a sum() generator

`wordtool/lines.py` counts non-blank lines with an explicit loop; `sum(1 for line in text.split("\n") if line.strip())` would be shorter. Style only.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: count_lines and bare-CR line endings

`count_lines` splits on `\n` only, so classic-Mac files using bare `\r` endings count as one line (CRLF is fine). `str.splitlines()` would fix it but also treats form feeds and Unicode separators as line breaks; decide which behavior is wanted.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: trim format_report docstring

`wordtool/report.py` has an Args/Returns docstring longer than its one-line function needs.

Source: [design.md](design.md), plan.md Task 2
