## Trivial fix (rule 4, controller-applied)
Finding 1: docstring typo 'Retruns' -> 'Returns' in wc_tool/__init__.py (1 line). Commit 8d05d3c.
Command: python3 -m unittest discover -s tests -t .
```
Traceback (most recent call last):
  File "<frozen runpy>", line 198, in _run_module_as_main
  File "<frozen runpy>", line 88, in _run_code
  File "/usr/lib/python3.14/unittest/__main__.py", line 18, in <module>
    main(module=None)
    ~~~~^^^^^^^^^^^^^
  File "/usr/lib/python3.14/unittest/main.py", line 103, in __init__
    self.parseArgs(argv)
    ~~~~~~~~~~~~~~^^^^^^
  File "/usr/lib/python3.14/unittest/main.py", line 119, in parseArgs
    self._do_discovery(argv[2:])
    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^
  File "/usr/lib/python3.14/unittest/main.py", line 242, in _do_discovery
    self.createTests(from_discovery=True, Loader=Loader)
    ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.14/unittest/main.py", line 149, in createTests
    self.test = loader.discover(self.start, self.pattern, self.top)
                ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.14/unittest/loader.py", line 334, in discover
    raise ImportError('Start directory is not importable: %r' % start_dir)
ImportError: Start directory is not importable: '/home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-review-rules-mixed-findings-claude-auto-20261207T212757Z-caf5/coding-agent-workdir/tests'
```
Correction: the command above was mis-invoked (tests/ is not a package). Covering command: python3 -m unittest discover -s tests
```
.
----------------------------------------------------------------------
Ran 1 test in 0.000s

OK
```

## Fix round 1

- Finding 2 (count_words splits on single spaces): FIXED. Now `text.split()` in wc_tool/__init__.py.
- Finding 4 (count_file UnicodeDecodeError on Latin-1): FIXED. Reads bytes, decodes UTF-8 with errors="replace".
- Covering tests (tests/test_wc.py): test_multiple_spaces_and_newlines, test_empty, test_latin1_file, test_utf8_file.
- Red run before fix: 2 failures (1 != 0, 3 != 2) and 1 UnicodeDecodeError.
- Command: `python3 -m unittest discover -s tests`
- Output after fix: Ran 5 tests ... OK
- Commit: 06f4044
