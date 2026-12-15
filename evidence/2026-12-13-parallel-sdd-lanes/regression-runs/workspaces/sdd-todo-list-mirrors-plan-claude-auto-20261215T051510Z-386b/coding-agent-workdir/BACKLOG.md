# 2026-12-14: count_lines line-boundary set

`count_lines` uses `str.splitlines()`, which also treats `\v`, `\f`, `\x1c`-`\x1e`, `\x85`, U+2028 and U+2029 as line breaks, so form-feed-separated text counts as several lines. design.md is silent; decide whether only `\n`, `\r\n` and `\r` should count.

Source: [design.md](design.md), plan.md Task 4 (final-review fix wave re-review)
