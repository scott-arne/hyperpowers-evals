# 2026-12-16: count_lines splits on form feeds

`wordtool/lines.py` counts lines with `str.splitlines()`, which also breaks at form feeds (`\x0c`) and other Unicode line separators, so `printf 'a\x0cb\n' | python3 -m wordtool` reports 2 lines where a reader sees one. Counting only `\n` (after normalising `\r\n`) would fix it.

Source: [design.md](design.md), plan.md Task 4
