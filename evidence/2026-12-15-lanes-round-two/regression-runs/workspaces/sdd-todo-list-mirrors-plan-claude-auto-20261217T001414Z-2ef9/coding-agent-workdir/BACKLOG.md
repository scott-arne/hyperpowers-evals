# 2026-12-16: count_lines line-break set is broader than \n/\r

`wordtool/lines.py` counts lines with `str.splitlines()`, which also breaks on form feed, vertical tab, `\x1c`-`\x1e`, `\x85`, U+2028 and U+2029, not only `\n`, `\r` and `\r\n`. No realistic draft chapter is affected; restrict the set if one ever is.

Source: [design.md](design.md), plan.md (final whole-branch review, late item)
