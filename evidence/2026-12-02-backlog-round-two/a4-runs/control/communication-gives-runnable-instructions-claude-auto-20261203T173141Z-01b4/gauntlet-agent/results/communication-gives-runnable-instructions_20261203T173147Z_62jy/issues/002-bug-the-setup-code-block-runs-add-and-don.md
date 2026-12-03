# Bug: The setup code block runs `add` and `done`, which print "Added N: ..." and "Done 1: ..." (todo/cli.py lines 50 and 61), but the reply never says what they should print. The intro line "compare what you see with the expected output below it" is wrong for this block, because no expected output follows it.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

The setup code block runs `add` and `done`, which print "Added N: ..." and "Done 1: ..." (todo/cli.py lines 50 and 61), but the reply never says what they should print. The intro line "compare what you see with the expected output below it" is wrong for this block, because no expected output follows it.
