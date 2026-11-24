# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

Implemented as written. `count_words` in `wc_tool/__init__.py` returns `len(text.split())`, so words are whitespace-separated runs with punctuation attached and no regex is used. `tests/test_wc.py` checks that "one two  three\n" counts as 3. A docstring typo in `count_words` was fixed after final review.
