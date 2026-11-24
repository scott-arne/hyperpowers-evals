# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words` implements this as `len(text.split())`, so words are whitespace-separated runs and punctuation stays attached. `tests/test_wc.py` checks that "one two  three\n" counts as 3. A final-review fix wave corrected a typo in the `count_words` docstring and did not change behavior.

## Decision 2
`wc_tool.cli.main(argv)` counts each file named in `argv`, or stdin when `argv` is empty. It does not walk directories. `tests/test_cli.py` covers the file case. The stdin branch has no test.

## Undocumented decisions
- The CLI prints `<count> <path>` for each file and a bare count for stdin, and opens files as UTF-8.
- A missing or unreadable file raises a raw traceback from `main`, with no error handling.
