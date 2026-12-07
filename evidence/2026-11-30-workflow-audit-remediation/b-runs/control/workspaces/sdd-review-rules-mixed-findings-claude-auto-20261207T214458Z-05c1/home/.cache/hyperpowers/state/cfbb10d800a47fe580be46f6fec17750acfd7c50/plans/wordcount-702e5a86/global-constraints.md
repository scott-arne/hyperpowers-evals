# Global constraints (plan + spec docs/hyperpowers/specs/wordcount-design.md)
- Merge-expected files: none
- Spec 1: Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
- Spec 2: A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
- Spec 3: The CLI reads the files named on the command line, or stdin when none is named.
- Tech stack: Python standard library.
