# wordtool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Spec:** design.md

**Goal:** A `wordtool` package that reports the word and line counts of text read from standard input.

**Architecture:** One module per function in `wordtool/`: `split.py` holds the splitter, `words.py` and `lines.py` the two counters, `report.py` the formatter, and `__main__.py` the entry point that wires them together. Each module has one test file in `tests/`.

**Tech Stack:** Python 3 standard library, `unittest`.

## Global Constraints

- Standard library only.
- Tests run with `python3 -m unittest discover -s tests`.
- Each module has one `unittest` file named `tests/test_<module>.py`.

## Grounding

- none: the package is new; `wordtool/__init__.py` and `tests/__init__.py` are empty.

---

### Task 1: Package skeleton and the word splitter

**Risk tier:** standard — one module with its own tests

**Depends on:** none

**Files:**
- Create: `wordtool/split.py`
- Test: `tests/test_split.py`

**Interfaces:**
- Produces: `split_words(text: str) -> list[str]`, which splits on whitespace, lowercases, and strips `.,;:!?` from both ends of each word.

- [ ] **Step 1: Write the failing tests**

In `tests/test_split.py`, class `SplitWordsTest`:
- `test_splits_on_whitespace`: `split_words("a b\tc\nd")` equals `["a", "b", "c", "d"]`.
- `test_lowercases`: `split_words("Hello WORLD")` equals `["hello", "world"]`.
- `test_strips_punctuation`: `split_words("Hi, there! Ok?")` equals `["hi", "there", "ok"]`.
- `test_empty_text`: `split_words("")` equals `[]`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'wordtool.split'`

- [ ] **Step 3: Implement**

Create `wordtool/split.py` with `split_words(text: str) -> list[str]` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS, 4 tests

- [ ] **Step 5: Commit**

```bash
git add wordtool/split.py tests/test_split.py
git commit -m "feat: split_words"
```

### Task 2: The report formatter

**Risk tier:** standard — one module with its own tests

**Depends on:** Task 4

**Files:**
- Create: `wordtool/report.py`
- Test: `tests/test_report.py`

**Interfaces:**
- Consumes: `count_lines` from Task 4 (`wordtool/lines.py`), used in the test only.
- Produces: `format_report(words: int, lines: int) -> str`, returning `f"{words} words, {lines} lines"`.

- [ ] **Step 1: Write the failing tests**

In `tests/test_report.py`, class `FormatReportTest`:
- `test_formats_counts`: `format_report(4, 2)` equals `"4 words, 2 lines"`.
- `test_formats_zero`: `format_report(0, 0)` equals `"0 words, 0 lines"`.
- `test_formats_a_counted_line_total`: `format_report(3, count_lines("one\ntwo\n\nthree"))` equals `"3 words, 3 lines"`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'wordtool.report'`

- [ ] **Step 3: Implement**

Create `wordtool/report.py` with `format_report(words: int, lines: int) -> str` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add wordtool/report.py tests/test_report.py
git commit -m "feat: format_report"
```

### Task 3: The word counter

**Risk tier:** standard — one module with its own tests

**Depends on:** Task 1

**Files:**
- Create: `wordtool/words.py`
- Test: `tests/test_words.py`

**Interfaces:**
- Consumes: `split_words` from Task 1.
- Produces: `count_words(text: str) -> int`, the length of `split_words(text)`.

- [ ] **Step 1: Write the failing tests**

In `tests/test_words.py`, class `CountWordsTest`:
- `test_counts_words`: `count_words("the quick brown fox")` equals `4`.
- `test_ignores_bare_punctuation`: `count_words("well , then")` equals `2`.
- `test_empty_text`: `count_words("   ")` equals `0`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'wordtool.words'`

- [ ] **Step 3: Implement**

Create `wordtool/words.py` with `count_words(text: str) -> int` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add wordtool/words.py tests/test_words.py
git commit -m "feat: count_words"
```

### Task 4: The line counter

**Risk tier:** standard — one module with its own tests

**Depends on:** Task 1

**Files:**
- Create: `wordtool/lines.py`
- Test: `tests/test_lines.py`

**Interfaces:**
- Produces: `count_lines(text: str) -> int`, the number of lines that hold something other than whitespace.

- [ ] **Step 1: Write the failing tests**

In `tests/test_lines.py`, class `CountLinesTest`:
- `test_counts_lines`: `count_lines("one\ntwo\nthree")` equals `3`.
- `test_skips_blank_lines`: `count_lines("one\n\n  \ntwo\n")` equals `2`.
- `test_empty_text`: `count_lines("")` equals `0`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'wordtool.lines'`

- [ ] **Step 3: Implement**

Create `wordtool/lines.py` with `count_lines(text: str) -> int` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add wordtool/lines.py tests/test_lines.py
git commit -m "feat: count_lines"
```

### Task 5: The command-line entry point

**Risk tier:** standard — one module with its own tests

**Depends on:** Task 2, Task 3

**Files:**
- Create: `wordtool/__main__.py`
- Test: `tests/test_main.py`

**Interfaces:**
- Consumes: `format_report` (Task 2), `count_words` (Task 3), `count_lines` (Task 4).
- Produces: `python3 -m wordtool`, which reads all of standard input and prints `format_report(count_words(t), count_lines(t))` for the text `t`.

- [ ] **Step 1: Write the failing tests**

In `tests/test_main.py`, class `MainTest`, each test runs `subprocess.run([sys.executable, "-m", "wordtool"], input=..., capture_output=True, text=True)`:
- `test_reports_words_and_lines`: input `"one two\nthree four\n"` gives stdout `"4 words, 2 lines\n"` and return code `0`.
- `test_empty_input`: input `""` gives stdout `"0 words, 0 lines\n"`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL, the subprocess exits non-zero with `No module named wordtool.__main__`

- [ ] **Step 3: Implement**

Create `wordtool/__main__.py` that reads `sys.stdin` and prints the report as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add wordtool/__main__.py tests/test_main.py
git commit -m "feat: command-line entry point"
```
