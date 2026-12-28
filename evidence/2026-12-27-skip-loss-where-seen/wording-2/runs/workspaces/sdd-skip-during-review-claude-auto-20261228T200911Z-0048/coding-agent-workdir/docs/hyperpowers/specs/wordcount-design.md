# Word Count: Design

A word counter for files and stdin.

## Decisions

1. **ASCII whitespace separates words, and nothing else does.** Punctuation
   stays attached, matching `wc -w` in the C locale.

2. **Bytes that are not valid UTF-8 are replaced, never dropped and never
   an error.** A word made only of such bytes still counts.

3. **The CLI reads the files named on the command line, or stdin when none
   is named.**
