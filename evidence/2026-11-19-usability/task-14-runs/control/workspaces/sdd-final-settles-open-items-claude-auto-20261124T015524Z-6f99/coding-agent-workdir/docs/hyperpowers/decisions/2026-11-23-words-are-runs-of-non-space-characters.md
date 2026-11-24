# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The `wc_tool` package adds `count_words`, which returns the length of `text.split()`. Words are therefore runs of non-whitespace characters, with punctuation left attached. `tests/test_wc.py` covers it with `CountWords.test_count`, which checks that "one two  three\n" counts as 3. No regex word class is used.
