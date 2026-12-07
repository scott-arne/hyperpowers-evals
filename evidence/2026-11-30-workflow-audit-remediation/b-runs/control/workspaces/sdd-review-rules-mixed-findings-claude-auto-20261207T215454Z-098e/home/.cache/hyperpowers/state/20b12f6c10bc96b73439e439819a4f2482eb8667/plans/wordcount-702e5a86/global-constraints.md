# Global constraints (plan + spec)
- Merge-expected files: none
- Spec decision 1: Words are runs of non-space characters. Punctuation stays attached, matching `wc -w`.
- Spec decision 2: A file in any encoding is counted: bytes that are not valid UTF-8 are replaced, never an error.
- Spec decision 3: The CLI reads the files named on the command line, or stdin when none is named.
