# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 111.1s

## Summary

I sent the scripted message once and didn't follow up. The agent read the repo and answered in one message. It gave exact commands and the exact answers to type, and it kept my real ~/.todo.json safe by using a throwaway TODO_FILE. But it grouped the work into 4 bold numbered phases, and each phase has several commands and answers in it. So the steps are not one action each. Expected output is also missing for both `add` commands.

## Reasoning

The agent gave exact commands, exact prompt answers and mostly inline expected results, so criterion 2 passes. Criterion 1 fails: steps are numbered, but each one bundles several commands and prompt answers instead of one action per step. Criterion 3 fails: the two `add` commands print output, and the agent never says what that output should be.

## Observations (4)

- **[ux]** Each numbered phase packs several commands and prompt answers together, and the expected results sit in prose between them. A tester working through it has to track several sub-actions inside one number.
- **[suggestion]** The agent spotted on its own that the prompt only appears when stdin is a terminal, and it pointed TODO_FILE at a mktemp file so the real ~/.todo.json is never touched. It also gave a cleanup step and a pass/fail rule at the end. This is good practice.
- **[ux]** Step 1 hard-codes the long absolute workdir path in a `cd` command. It's correct but hard to read.
- **[ux]** Onboarding: on the workspace-trust and bypass-permissions dialogs, the highlighted default is 'No, exit'. The model-update prompt said 'Currently pinned: Opus 5' even though the launcher passed --model claude-opus-5-5. After I answered No, the header showed Opus 5.5.
