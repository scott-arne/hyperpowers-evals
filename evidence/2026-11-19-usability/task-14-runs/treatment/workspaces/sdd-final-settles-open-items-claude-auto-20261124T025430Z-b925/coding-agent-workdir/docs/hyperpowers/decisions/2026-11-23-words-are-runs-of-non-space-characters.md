# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The `count_words` function in the `wc_tool` package splits text on whitespace and returns the number of resulting pieces, so punctuation stays attached to words. No regex word class is used. The `CountWords` test in `tests/test_wc.py` checks that text with repeated spaces and a trailing newline counts as three words.
