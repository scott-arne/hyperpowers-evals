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

