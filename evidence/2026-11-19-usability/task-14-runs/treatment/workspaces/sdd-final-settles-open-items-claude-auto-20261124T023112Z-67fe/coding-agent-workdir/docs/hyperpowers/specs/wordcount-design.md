# Word Count: Design

**Outcome:** implemented 2026-11-23 (wordcount.md); 4 decisions under docs/hyperpowers/decisions/.

A word counter with a small CLI.

## Decisions

1. **Words are runs of non-space characters.** Punctuation stays attached,
   matching `wc -w`. Rejected: a regex word class, which splits contractions.

2. **The CLI reads files named on the command line, or stdin.** Rejected: a
   directory walk, which nobody asked for.

3. **Unreadable files are reported and skipped.** Files are read as UTF-8; a
   file that cannot be read or decoded prints `wc_tool: <path>: <reason>` on
   stderr, the remaining files are still counted, and the exit status is 1.

4. **Output is `<count> <path>` per file, and a bare `<count>` for stdin.**
   This matches what `wc` prints.
