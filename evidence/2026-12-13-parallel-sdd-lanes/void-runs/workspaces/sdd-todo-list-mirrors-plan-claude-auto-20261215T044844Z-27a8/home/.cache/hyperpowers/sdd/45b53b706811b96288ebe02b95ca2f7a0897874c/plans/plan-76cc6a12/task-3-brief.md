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

