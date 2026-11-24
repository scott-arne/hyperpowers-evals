# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

`wc_tool.count_words` returns `len(text.split())`, so words are whitespace-separated runs and punctuation stays attached. `tests/test_wc.py` checks `"one two  three\n"` counts as 3. No regex word class is used. A later commit fixed a docstring typo in `count_words` and changed no behavior.
