### Task 3: The quantity total

**Risk tier:** standard — one module that sums parsed quantities, with its own tests

**Depends on:** Task 1

**Files:**
- Create: `inventory/totals.py`
- Test: `tests/test_totals.py`

**Interfaces:**
- Consumes: `parse_line` from Task 1.
- Produces: `total_quantity(lines: list[str]) -> int`, the sum of the quantities `parse_line` finds in `lines`.

- [ ] **Step 1: Write the failing tests**

In `tests/test_totals.py`, class `TotalQuantityTest`:
- `test_total_quantity`: `total_quantity(["bolt,3", "nut,4"])` equals `7`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'inventory.totals'`

- [ ] **Step 3: Implement**

Create `inventory/totals.py` with `total_quantity(lines: list[str]) -> int` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add inventory/totals.py tests/test_totals.py
git commit -m "feat: total_quantity"
```

