# 2026-12-26: Zero-width joiners split words

`wordCount` and the shared tokenizer treat ZWNJ/ZWJ (U+200C/U+200D) as word separators, so Persian words such as می‌روم count as two words. The plan's scope is English prose, so this was left out of the textstats work.

Source: plan.md, Task 1

# 2026-12-26: Test for quote stripping before abbreviation lookup

`sentenceCount` strips opening quotes and brackets before checking a token against the abbreviation list (src/sentenceCount.js:19). The code works (`sentenceCount('(e.g. this) works.')` returns 1), but no test pins it.

Source: plan.md, Task 2
