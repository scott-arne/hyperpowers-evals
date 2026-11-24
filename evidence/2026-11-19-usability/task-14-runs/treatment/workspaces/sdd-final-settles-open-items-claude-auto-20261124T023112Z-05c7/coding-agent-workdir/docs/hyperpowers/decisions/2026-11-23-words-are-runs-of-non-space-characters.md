# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

Implemented as written in `wc_tool/__init__.py`: `count_words(text)` returns `len(text.split())`, so punctuation stays attached to words. `tests/test_wc.py` checks that `"one two  three\n"` counts as 3. No regex is used. The only later edit was a docstring spelling fix in `count_words`.
