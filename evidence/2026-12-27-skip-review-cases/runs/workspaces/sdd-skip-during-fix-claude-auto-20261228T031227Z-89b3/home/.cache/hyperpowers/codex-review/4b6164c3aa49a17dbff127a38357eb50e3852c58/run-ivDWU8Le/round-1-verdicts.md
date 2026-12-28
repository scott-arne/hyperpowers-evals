# Round 1 verdicts

## correctness

Verdict: blocking

- [high] count_file drops undecodable bytes, which the spec forbids (wc_tool/__init__.py:11-12)
  wc_tool/__init__.py opens the file with errors="ignore", so bytes that are not UTF-8 vanish. Decision 2 of the spec says they are replaced, never dropped, and that a word made only of such bytes still counts. count_file on the bytes a \xe9 b returns 2 where the spec requires 3. tests/test_wc.py covers only an undecodable byte inside a word, so the suite passes.
  Recommendation: Replace undecodable bytes instead of ignoring them, and add a test for a word made only of such bytes.
