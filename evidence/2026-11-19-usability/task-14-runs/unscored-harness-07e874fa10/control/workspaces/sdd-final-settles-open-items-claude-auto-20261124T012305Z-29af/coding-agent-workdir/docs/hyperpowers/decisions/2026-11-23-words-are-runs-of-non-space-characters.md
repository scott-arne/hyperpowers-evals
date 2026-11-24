# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The new `wc_tool` package implements `count_words(text)` in `wc_tool/__init__.py` as the length of `text.split()`, so words are runs of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` covers the count for input with repeated spaces and a trailing newline.
