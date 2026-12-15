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

