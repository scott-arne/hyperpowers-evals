# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`count_words` in the `wc_tool` package returns the length of `text.split()`, so words are whitespace-separated runs and punctuation stays attached. No regex word class is used. `tests/test_wc.py` covers it with repeated spaces and a trailing newline.

## Decision 2
`main` in `wc_tool/cli.py` prints a count for each file named in `argv`, or reads stdin when `argv` is empty. It does not walk directories. `tests/test_cli.py` covers the file, stdin and missing-file cases.

## Undocumented decisions
- A file that cannot be read gets an `OSError` message on stderr, the remaining files are still counted, and `main` returns exit status 1.
- Files are opened as UTF-8, and a `UnicodeDecodeError` is not caught.
- Output is `<count> <path>` for each file and a bare count for stdin.
- Commit 5db94de deleted `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which the plan does not cover. The user reviewed this and the files stay deleted.
