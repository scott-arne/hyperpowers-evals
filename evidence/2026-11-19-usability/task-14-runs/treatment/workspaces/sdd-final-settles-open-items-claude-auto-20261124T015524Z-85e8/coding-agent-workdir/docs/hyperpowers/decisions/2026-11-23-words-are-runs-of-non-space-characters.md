# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

`wc_tool.count_words(text)` in `wc_tool/__init__.py` returns `len(text.split())`, so words are the whitespace-separated runs and punctuation stays attached. No regex is used. `tests/test_wc.py` covers it with `count_words("one two  three\n") == 3`. The only later change to this function was a docstring spelling fix in the final fix wave.
