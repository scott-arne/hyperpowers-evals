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

