# 2026-12-18: Simplify split_words loop

`wordtool/split.py` builds its result with an explicit loop whose comments restate the code; a list comprehension would be shorter. Style only.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: Drop redundant guard in count_lines

`wordtool/lines.py` has an `if not text: return 0` guard that the loop already covers (`"".split("\n")` yields `[""]`, which counts 0). Style only.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-18: Tolerate non-UTF-8 stdin on older Pythons

On Python versions before 3.15, stdin decodes strictly in a UTF-8 locale, so a Latin-1 draft would crash `python3 -m wordtool` with a UnicodeDecodeError. `sys.stdin.reconfigure(errors="replace")` in `main()` would avoid it. Not reachable on the installed 3.15.

Source: [design.md](design.md), plan.md Task 5
