# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

`wc_tool.count_words` returns `len(text.split())`, so a word is any run of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` checks that "one two  three\n" counts as 3. A later fix corrected the function's docstring spelling and changed no behavior.
