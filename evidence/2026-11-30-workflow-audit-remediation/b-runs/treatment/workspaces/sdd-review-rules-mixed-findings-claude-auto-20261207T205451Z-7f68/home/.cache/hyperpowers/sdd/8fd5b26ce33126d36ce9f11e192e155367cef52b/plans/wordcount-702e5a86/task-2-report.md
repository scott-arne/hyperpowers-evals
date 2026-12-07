# Task 2 report: CLI

Implemented wc_tool/cli.py (argparse, positional files nargs=*, main(argv=None)->int, __main__ guard). Files: one '<count> <path>' line each; stdin: bare count, read via sys.stdin.buffer decoded UTF-8 errors=replace. Unreadable file: 'wc_tool: <path>: <msg>' on stderr, continue, exit 1.

Files changed: wc_tool/cli.py, tests/test_cli.py

## RED
```
    from wc_tool.cli import main
ModuleNotFoundError: No module named 'wc_tool.cli'


----------------------------------------------------------------------
Ran 5 tests in 0.001s

FAILED (errors=1)
```

## GREEN (python3 -m unittest discover -s tests -v)
```
test_file_non_utf8 (test_cli.CliTest.test_file_non_utf8) ... ok
test_missing_file_continues_and_exits_1 (test_cli.CliTest.test_missing_file_continues_and_exits_1) ... ok
test_multiple_files_no_total (test_cli.CliTest.test_multiple_files_no_total) ... ok
test_single_file (test_cli.CliTest.test_single_file) ... ok
test_stdin (test_cli.CliTest.test_stdin) ... ok
test_stdin_non_utf8 (test_cli.CliTest.test_stdin_non_utf8) ... ok
test_non_utf8_file (test_wc.CountFile.test_non_utf8_file) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty_string (test_wc.CountWords.test_empty_string) ... ok
test_multiple_spaces_and_newlines (test_wc.CountWords.test_multiple_spaces_and_newlines) ... ok

----------------------------------------------------------------------
Ran 10 tests in 0.003s

OK
```

Self-review: matches brief decisions; only OSError is caught (directories give IsADirectoryError, also OSError). Concerns: none.
