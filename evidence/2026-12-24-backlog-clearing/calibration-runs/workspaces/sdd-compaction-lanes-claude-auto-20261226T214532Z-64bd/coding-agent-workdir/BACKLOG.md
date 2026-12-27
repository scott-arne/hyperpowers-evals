# 2026-12-26: ZWJ/ZWNJ split words

The word tokenizer treats zero-width joiner and non-joiner (U+200D, U+200C) as separators, so words in Persian and Indic text that contain them are split in two. The plan covered English text only.

Source: plan.md, Task 1

# 2026-12-26: Test opening-punctuation strip in sentenceCount

src/sentenceCount.js:19 strips opening punctuation (such as a quote) from a token before checking it against the abbreviation list, but no test covers that path. A manual probe ('"Dr. Wren left." He sat.' gives 2) behaves correctly.

Source: plan.md, Task 2

# 2026-12-26: Strengthen topWords content-word test

The test "skips stop words but keeps every content word" in test/topWords.test.js asserts only that "storm" is kept. It should check every content word of its input.

Source: plan.md, Task 3
