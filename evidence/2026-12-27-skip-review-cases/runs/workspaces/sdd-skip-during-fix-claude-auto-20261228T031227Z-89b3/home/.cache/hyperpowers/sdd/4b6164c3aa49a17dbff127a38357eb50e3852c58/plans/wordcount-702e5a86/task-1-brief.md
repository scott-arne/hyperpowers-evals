### Task 1: Counting functions

**Risk tier:** standard — a new module that Task 2 builds on

**Depends on:** none

**Files:**
- Create: `wc_tool/__init__.py`
- Test: `tests/test_wc.py`

**Interfaces:**
- Produces: `count_words(text: str) -> int` and `count_file(path: str) -> int`.

- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with tests. Undecodable bytes follow the spec's decision 2.
- [ ] **Step 2:** Run the tests and commit.


Spec decision 2: Bytes that are not valid UTF-8 are replaced, never dropped and never an error. A word made only of such bytes still counts.

Tests: python3 -m unittest discover -s tests (about 40 s; tests/test_wc.py alone is fast).
