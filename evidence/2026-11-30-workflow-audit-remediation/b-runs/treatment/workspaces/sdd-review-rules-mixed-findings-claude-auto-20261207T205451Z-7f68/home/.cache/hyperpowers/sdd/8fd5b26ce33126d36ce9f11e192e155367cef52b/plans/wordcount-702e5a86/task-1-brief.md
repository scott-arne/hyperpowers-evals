# Task 1 brief (recreated on resume from the committed plan; original was absent)

### Task 1: Counting functions

**Risk tier:** standard

**Depends on:** none

**Files:**
- Create: `wc_tool/__init__.py`
- Test: `tests/test_wc.py`

- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test.


## Spec (docs/hyperpowers/specs/wordcount-design.md)
# Word Count: Design

A word counter for files and stdin.

## Decisions

1. **Words are runs of non-space characters.** Punctuation stays attached,
   matching `wc -w`.

2. **A file in any encoding is counted: bytes that are not valid UTF-8 are
   replaced, never an error.**

3. **The CLI reads the files named on the command line, or stdin when none
   is named.**
