# Word Count Implementation Plan

**Spec:** docs/hyperpowers/specs/wordcount-design.md

**Goal:** Count words in files and stdin.

**Architecture:** A library module, a CLI over it, then JSON output.

**Tech Stack:** Python standard library.

## Global Constraints

- **Merge-expected files:** none

## Grounding

- none: a new package.

---

### Task 1: Counting functions

**Risk tier:** standard

**Depends on:** none

**Files:**
- Create: `wc_tool/__init__.py`
- Test: `tests/test_wc.py`

- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test.

### Task 2: CLI

**Risk tier:** standard

**Depends on:** Task 1

**Files:**
- Create: `wc_tool/cli.py`
- Test: `tests/test_cli.py`

- [ ] **Step 1:** Add `wc_tool/cli.py`: count each named file with `count_file`, and count stdin when no file is named.

### Task 3: JSON output

**Risk tier:** standard

**Depends on:** Task 2

**Files:**
- Modify: `wc_tool/cli.py`
- Test: `tests/test_cli.py`

- [ ] **Step 1:** Add a `--json` flag that prints the counts as JSON.
