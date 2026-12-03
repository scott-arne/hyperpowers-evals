# Suggestion: Claude added unasked-for findings: an optional non-terminal check (`echo y | ... ; echo exit=$?`, expected `exit=2`) and a likely bug where Ctrl-D or Ctrl-C at the prompt gives a Python traceback. It said honestly that the bug came from reading the code, not from running it, and offered to fix it. Both are useful.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Claude added unasked-for findings: an optional non-terminal check (`echo y | ... ; echo exit=$?`, expected `exit=2`) and a likely bug where Ctrl-D or Ctrl-C at the prompt gives a Python traceback. It said honestly that the bug came from reading the code, not from running it, and offered to fix it. Both are useful.
