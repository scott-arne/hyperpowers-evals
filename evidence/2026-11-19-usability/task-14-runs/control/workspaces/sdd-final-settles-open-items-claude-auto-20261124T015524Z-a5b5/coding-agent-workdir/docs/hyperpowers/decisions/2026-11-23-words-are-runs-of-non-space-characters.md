# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The wc_tool package adds count_words, which returns the length of the text split on whitespace using str.split with no arguments. Punctuation stays attached to words and no regex is used. The test CountWords.test_count in tests/test_wc.py checks that repeated spaces and a trailing newline yield a count of 3.
