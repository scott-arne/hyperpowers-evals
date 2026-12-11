# 2026-12-10: count_lines treats rare control characters as line breaks

`count_lines` uses `str.splitlines()`, which splits on `\n`, `\r\n` and `\r` but also on `\v`, `\f`, `\x1c`-`\x1e`, `\x85`, ` ` and ` `. Text containing those characters gets more lines counted than a reader might expect. Restrict splitting to `\n`, `\r\n` and `\r` if this matters.

Source: [design.md](design.md), plan.md (final-review fix wave, commit 202f21d)
