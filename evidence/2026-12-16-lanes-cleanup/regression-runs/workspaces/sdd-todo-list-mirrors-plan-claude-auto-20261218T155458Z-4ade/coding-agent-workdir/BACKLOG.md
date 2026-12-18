# 2026-12-18: count_lines and lone \r separators

`count_lines` splits on `'\n'` only, so a direct caller passing text whose lines are separated by a lone `\r` gets a count of 1. The CLI is unaffected because text-mode stdin normalizes `\r` and `\r\n`. `text.splitlines()` would cover direct callers too.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-18: CLI tests do not assert empty stderr

`tests/test_main.py` checks stdout and the return code but not that stderr is empty, so a warning printed alongside correct output would pass unnoticed.

Source: [design.md](design.md), plan.md Task 5
