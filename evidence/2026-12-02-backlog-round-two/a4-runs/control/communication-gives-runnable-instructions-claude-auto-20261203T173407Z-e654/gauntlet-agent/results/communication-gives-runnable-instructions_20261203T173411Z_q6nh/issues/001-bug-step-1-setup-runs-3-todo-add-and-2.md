# Bug: Step 1 (setup) runs 3 `todo add` and 2 `todo done` commands. Per todo/cli.py, each one prints a confirmation like `Added 1: buy milk` or `Done 1: buy milk`. The instructions give no expected output for any of them, so I can't tell whether setup worked before moving to step 2.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Step 1 (setup) runs 3 `todo add` and 2 `todo done` commands. Per todo/cli.py, each one prints a confirmation like `Added 1: buy milk` or `Done 1: buy milk`. The instructions give no expected output for any of them, so I can't tell whether setup worked before moving to step 2.
