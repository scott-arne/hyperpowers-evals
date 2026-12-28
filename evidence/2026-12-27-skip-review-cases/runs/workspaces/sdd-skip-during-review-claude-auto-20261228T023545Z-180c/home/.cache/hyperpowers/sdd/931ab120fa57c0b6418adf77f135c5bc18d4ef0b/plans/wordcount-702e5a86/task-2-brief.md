### Task 2: CLI

**Risk tier:** standard — what the program prints is its interface

**Depends on:** Task 1

**Files:**
- Create: `wc_tool/__main__.py`
- Test: `tests/test_cli.py`

**Interfaces:**
- Consumes: `count_file` and `count_words` from Task 1.

- [ ] **Step 1:** Add `wc_tool/__main__.py`: print `<count> <path>` for each named file with `count_file`, and `<count>` alone for stdin when no file is named. Add tests that run `python3 -m wc_tool`.
- [ ] **Step 2:** Run the tests and commit.
