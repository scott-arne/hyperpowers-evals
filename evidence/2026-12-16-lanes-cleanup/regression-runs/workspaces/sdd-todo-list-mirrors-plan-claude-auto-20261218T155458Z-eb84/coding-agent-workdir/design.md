# wordtool: Design

`wordtool` reads text on standard input and prints a one-line report of how
many words and lines it holds, for the docs team's draft chapters.

## Requirements

1. `split_words(text)` splits `text` on whitespace, lowercases each word and
   strips the characters `.,;:!?` from both ends of it. Words that are empty
   after stripping are dropped.
2. `count_words(text)` returns the number of words `split_words` finds.
3. `count_lines(text)` returns the number of non-empty lines in `text`. A line
   holding only whitespace is empty.
4. `format_report(words, lines)` returns `"<words> words, <lines> lines"`, for
   example `"4 words, 2 lines"`.
5. `python3 -m wordtool` reads all of standard input and prints
   `format_report(count_words(text), count_lines(text))`.
6. Standard library only. Tests use `unittest` and run with
   `python3 -m unittest discover -s tests`.

## Layout

One module per function in `wordtool/`: `split.py`, `words.py`, `lines.py`,
`report.py` and `__main__.py`. Each has one test file in `tests/`.
