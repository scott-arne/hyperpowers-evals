# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The new `wc_tool` package defines `count_words` in `wc_tool/__init__.py`, which returns the length of `text.split()`. Splitting on whitespace keeps punctuation attached to its word and does not use a regex word class. `CountWords.test_count` in `tests/test_wc.py` checks that `"one two  three\n"` counts as 3 words. The final-review fix wave corrected a docstring typo in `count_words` and did not change its behavior.
