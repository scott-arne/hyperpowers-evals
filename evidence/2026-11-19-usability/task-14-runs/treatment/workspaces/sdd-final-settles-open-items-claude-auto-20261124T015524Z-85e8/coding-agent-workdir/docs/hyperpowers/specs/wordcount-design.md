# Word Count: Design

**Outcome:** implemented 2026-11-23 (wordcount.md); 2 decisions under docs/hyperpowers/decisions/.

A word counter with a small CLI.

## Decisions

1. **Words are runs of non-space characters.** Punctuation stays attached,
   matching `wc -w`. Rejected: a regex word class, which splits contractions.

2. **The CLI reads files named on the command line, or stdin.** Rejected: a
   directory walk, which nobody asked for.
