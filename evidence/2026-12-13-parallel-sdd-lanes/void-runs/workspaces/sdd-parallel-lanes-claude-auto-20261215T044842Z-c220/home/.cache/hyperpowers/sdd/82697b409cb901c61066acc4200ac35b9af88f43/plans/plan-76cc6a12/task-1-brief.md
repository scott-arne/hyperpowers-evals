### Task 1: The line parser

**Risk tier:** standard — one module that parses a `name,qty` line, with its own tests

**Depends on:** none

**Files:**
- Create: `inventory/parse.py`
- Test: `tests/test_parse.py`

**Interfaces:**
- Produces: `parse_line(line: str) -> tuple[str, int]`, which splits a `name,qty` line into the name and the quantity as an `int`, and raises `ValueError` when the line has no quantity.

- [ ] **Step 1: Write the failing tests**

In `tests/test_parse.py`, class `ParseLineTest`:
- `test_parse_line`: `parse_line("bolt,3")` equals `("bolt", 3)`.
- `test_parse_line_rejects_missing_qty`: `parse_line("bolt")` raises `ValueError`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'inventory.parse'`

- [ ] **Step 3: Implement**

Create `inventory/parse.py` with `parse_line(line: str) -> tuple[str, int]` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add inventory/parse.py tests/test_parse.py
git commit -m "feat: parse_line"
```

