# Words are runs of non-space characters

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Words are runs of non-space characters.** Punctuation stays attached,
matching `wc -w`. Rejected: a regex word class, which splits contractions.

## What implementation changed

The wc_tool package adds count_words, which returns the length of the whitespace-split text, so punctuation stays attached to words. The tests in tests/test_wc.py cover empty input, whitespace-only input, and the attached-punctuation case ("don't stop." counts as 2). No regex word class is used.
