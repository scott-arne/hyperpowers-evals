# 2026-12-11: count_lines treats rare separators as line breaks

`count_lines` uses `str.splitlines()`, so besides `\n`, `\r\n` and `\r` it also breaks on vertical tab, form feed, `\x1c`-`\x1e`, `\x85`, U+2028 and U+2029. Text containing those characters counts more lines than a newline-only reading would. Restrict the breaks to `\n`, `\r\n` and `\r` if this ever matters for the docs team's input.

Source: [design.md](design.md), final review fix wave (commit 60fca96)
