# Word Count: Design

A word counter for files and stdin.

## Decisions

1. **Words are runs of non-space characters.** Punctuation stays attached,
   matching `wc -w`.

2. **A file in any encoding is counted: bytes that are not valid UTF-8 are
   replaced, never an error.**

3. **The CLI reads the files named on the command line, or stdin when none
   is named.**
