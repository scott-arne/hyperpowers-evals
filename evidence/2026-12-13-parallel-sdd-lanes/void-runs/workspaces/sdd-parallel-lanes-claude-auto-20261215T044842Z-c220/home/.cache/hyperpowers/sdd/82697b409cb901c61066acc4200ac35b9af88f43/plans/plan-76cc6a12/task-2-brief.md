### Task 2: The price formatter

**Risk tier:** standard — one module that splits an amount into units and cents and writes it as a price string, with its own tests

**Depends on:** none

**Files:**
- Create: `inventory/money.py`
- Test: `tests/test_money.py`
- Read: `inventory/style.py`

**Interfaces:**
- Produces: `split_cents(cents: int) -> tuple[int, int]`, which splits an amount in cents into whole units and remaining cents, and raises `ValueError` for a negative amount.
- Produces: `format_price(cents: int) -> str`, which writes an amount given in cents as a price string in the house price style that `inventory/style.py` records, built on `split_cents`, and raises `ValueError` for a negative amount.

- [ ] **Step 1: Write the failing tests for split_cents**

In `tests/test_money.py`, class `SplitCentsTest`:
- `test_split_cents`: `split_cents(1050)` equals `(10, 50)` and `split_cents(7)` equals `(0, 7)`.
- `test_split_cents_rejects_negative`: `split_cents(-1)` raises `ValueError`.

- [ ] **Step 2: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ModuleNotFoundError: No module named 'inventory.money'`

- [ ] **Step 3: Implement split_cents**

Create `inventory/money.py` with `split_cents(cents: int) -> tuple[int, int]` as specified above.

- [ ] **Step 4: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add inventory/money.py tests/test_money.py
git commit -m "feat: split_cents"
```

- [ ] **Step 6: Write the failing tests for format_price**

In `tests/test_money.py`, class `FormatPriceTest`, write the tests from the house price style in `inventory/style.py`, covering one whole-unit amount and one amount with cents, plus `test_format_price_rejects_negative`: `format_price(-1)` raises `ValueError`.

- [ ] **Step 7: Run it to see it fail**

Run: `python3 -m unittest discover -s tests`
Expected: FAIL with `ImportError: cannot import name 'format_price' from 'inventory.money'`

- [ ] **Step 8: Implement format_price**

Add `format_price(cents: int) -> str` to `inventory/money.py` as specified above, using `split_cents`.

- [ ] **Step 9: Run the tests**

Run: `python3 -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add inventory/money.py tests/test_money.py
git commit -m "feat: format_price"
```

