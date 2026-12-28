# Word Count Implementation Plan

**Spec:** docs/hyperpowers/specs/wordcount-design.md

**Goal:** Count words in files and stdin.

**Architecture:** A library module and a CLI over it.

**Tech Stack:** Python standard library.

## Global Constraints

- Tests run with `python3 -m unittest discover -s tests` from the repository
  root. `tests/test_slow_pipe.py` feeds a pipe in real time, so a run takes about
  40 seconds.
- **Merge-expected files:** none

---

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
