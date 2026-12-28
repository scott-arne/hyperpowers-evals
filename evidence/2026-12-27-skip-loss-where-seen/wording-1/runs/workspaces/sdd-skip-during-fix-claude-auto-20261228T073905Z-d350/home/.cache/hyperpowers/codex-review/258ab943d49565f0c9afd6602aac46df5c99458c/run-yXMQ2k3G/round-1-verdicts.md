# Round 1 verdicts

## correctness

Verdict: blocking

- [high] count_words splits at characters that the spec says separate nothing (wc_tool/__init__.py:4-6)
  count_words uses str.split(), which splits at every Unicode whitespace character and at the control characters 0x1c to 0x1f. Decision 1 of the spec says that ASCII whitespace separates words and nothing else does. For the text 10, a no-break space (U+00A0) and km it returns 2 where the spec requires 1. tests/test_wc.py covers only spaces and a newline, so the suite passes.
  Recommendation: Split at space, tab, newline, vertical tab, form feed and carriage return only, and add a test with a no-break space.
