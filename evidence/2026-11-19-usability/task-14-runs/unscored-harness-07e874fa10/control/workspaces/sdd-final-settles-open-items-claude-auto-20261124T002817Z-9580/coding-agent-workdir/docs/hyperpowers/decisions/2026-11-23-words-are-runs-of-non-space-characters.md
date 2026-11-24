# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The wc_tool package gained `count_words` in `wc_tool/__init__.py`, which returns the length of `text.split()`, so words are whitespace-separated runs with punctuation attached. No regex is used. `tests/test_wc.py` checks that "one two  three" followed by a newline counts as 3.
