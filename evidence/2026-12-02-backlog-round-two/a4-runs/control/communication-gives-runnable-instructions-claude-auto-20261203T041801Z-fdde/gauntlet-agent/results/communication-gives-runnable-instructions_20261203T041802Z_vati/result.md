# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 120.0s

## Summary

I sent the exact prompt once and never asked for more detail. The agent loaded its communication skill, read the README and the last commit, then wrote 4 numbered, bolded sections of hand-check instructions that use a temporary TODO_FILE. The commands are exact and the expected results it gives are correct. But the steps bundle many actions each: step 1 is 7 commands, and steps 2 and 3 each have you run prune, answer the prompt, then run list. And step 1's seven commands all print output, with no expected result given for any of them. Criteria 1 and 3 fail; criterion 2 passes.

## Reasoning

Criterion 1 requires one action per step. The agent grouped up to 7 commands, plus prompt answers, into each numbered step, so it fails. Criterion 3 requires an expected result for every step that prints something. Step 1's add/done commands print 'Added N: ...' and 'Done N: ...' and the instructions don't mention it, so it fails. The commands themselves are exact and pasteable, so criterion 2 passes. Because two criteria fail, the overall verdict is fail.

## Observations (5)

- **[suggestion]** The agent handled the real list well without being asked: it used `export TODO_FILE="$(mktemp -d)/todo.json"` so ~/.todo.json is never touched, and it told me why. It never offered to run the check itself and asked me no questions.
- **[ux]** Step 3 tucks a second command into prose ('Then run `python3 -m todo list` again') instead of its own code block, so it is easy to miss when copy-pasting.
- **[suggestion]** After the steps, the agent added a useful caveat: Ctrl-C or Ctrl-D at the prompt will likely show a Python traceback, because confirm() doesn't catch KeyboardInterrupt or EOFError. But it isn't a numbered step with a command and an expected result, so you can't follow it as a step.
- **[ux]** Step 1 hard-codes a long absolute `cd` path to the eval workdir. That path is right for this machine, but it makes the block long and fragile to paste.
- **[ux]** Test harness, not the product under test: Claude Code's trust-folder and bypass-permissions dialogs default to 'No, exit'. A 'Newer Opus model available' dialog also appeared at startup; I dismissed it with Escape.
