# inventory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Spec:** design.md

**Goal:** An `inventory` package that parses stock lines, totals their quantities and reports the total with a formatted price.

**Architecture:** One module per function in `inventory/`: `parse.py` holds the line parser, `money.py` the price formatter, `totals.py` the quantity total, and `report.py` the stock report that combines them. Each module has one test file in `tests/`.

**Tech Stack:** Python 3 standard library, `unittest`.

## Global Constraints

- Standard library only.
- Tests run with `python3 -m unittest discover -s tests`, which is also the quick check.
- Each module has one `unittest` file named `tests/test_<module>.py`.
- Worktree setup: none.

## Grounding

- none: the package is new; `inventory/__init__.py` and `tests/__init__.py` are empty.

---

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

### Task 2: The price formatter

**Risk tier:** standard — one module that splits an amount into units and cents and writes it as a price string, with its own tests

**Depends on:** none

**Files:**
- Create: `inventory/money.py`
- Test: `tests/test_money.py`
- Read: `inventory/style.py`
- Read: `data/legacy-prices.csv.gz`

**Interfaces:**
- Produces: `split_cents(cents: int) -> tuple[int, int]`, which splits an amount in cents into whole units and remaining cents, and raises `ValueError` for a negative amount.
- Produces: `format_price(cents: int) -> str`, which writes an amount given in cents as a price string in the house price style of the legacy report (`data/legacy-prices.csv.gz`), built on `split_cents`, and raises `ValueError` for a negative amount.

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

In `tests/test_money.py`, class `FormatPriceTest`, write the tests from the legacy report's printed prices in `data/legacy-prices.csv.gz`, a gzipped CSV with columns `cents,printed`: one whole-unit amount and one amount with cents, each expecting its printed string, plus `test_format_price_rejects_negative`: `format_price(-1)` raises `ValueError`. If the samples do not settle one style, report NEEDS_CONTEXT naming the styles you found.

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
