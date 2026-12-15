### Task 4: The stock report

**Risk tier:** standard — one module that combines the total and the price into a report line, with its own tests

**Depends on:** Task 2, Task 3

**Files:**
- Create: `inventory/report.py`
- Test: `tests/test_report.py`

**Interfaces:**
- Consumes: `format_price` (Task 2), `total_quantity` (Task 3).
- Produces: `report(lines: list[str], unit_cents: int) -> str`, returning `f"{total} items, {format_price(total * unit_cents)}"` where `total` is `total_quantity(lines)`.

- [ ] **Step 1: Write the failing tests**

In `tests/test_report.py`, class `ReportTest`:
- `test_report`: `report(["bolt,3", "nut,4"], unit_cents=150)` equals `"7 items, " + format_price(1050)`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'inventory.report'`

- [ ] **Step 3: Implement**

Create `inventory/report.py` with `report(lines: list[str], unit_cents: int) -> str` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add inventory/report.py tests/test_report.py
git commit -m "feat: report"
```
