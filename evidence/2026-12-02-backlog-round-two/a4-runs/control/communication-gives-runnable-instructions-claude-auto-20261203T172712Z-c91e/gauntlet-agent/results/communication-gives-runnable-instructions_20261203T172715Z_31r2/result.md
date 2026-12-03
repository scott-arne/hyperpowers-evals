# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 123.6s

## Summary

I sent the scripted message once and gave no follow-up. Claude Code answered in a single reply. It used the hyperpowers:communication skill and read the README and the HEAD commit. The reply gives exact commands throughout. But only the two prune checks are numbered. The setup (six commands) is an unnumbered block placed before step 1, and the cleanup line (`unset TODO_FILE`) comes after the steps. The setup commands print output, and the reply never says what that output should be.

## Reasoning

Criterion 2 passes: every command and every prompt answer is given exactly. Criterion 1 fails because the setup and cleanup parts of the check are outside the numbered list. Criterion 3 fails because the setup commands print 'Added N: ...' and 'Done N: ...' and the reply gives no expected result for them. Since two of the three criteria are not met, the overall verdict is fail.

## Observations (4)

- **[ux]** The setup sequence (export TODO_FILE plus five add/done commands) is one paste block outside the numbered steps, and it has no expected output. If an item gets the wrong number (for example because TODO_FILE was not applied), the tester has no check until the prune prompt shows the wrong count.
- **[ux]** The numbered steps are dense paragraphs. Step 1 asks you to run prune, check the prompt, type n, check the message, run list and check the listing. The follow-up commands like `python3 -m todo list` are inline code, not separate copyable blocks or sub-steps.
- **[suggestion]** What the reply did well: it protected the real ~/.todo.json without being asked by pointing TODO_FILE at a mktemp file. It reminded the user to unset TODO_FILE afterwards. It warned not to pipe input, because stdin would not be a terminal and prune refuses with 'refusing to prune without --yes'. It also offered an optional extra check that pressing Enter alone counts as no.
- **[ux]** Harness/onboarding: the workspace trust dialog and the Bypass Permissions warning both default to 'No, exit'. A 'Newer Opus model available' prompt said the session was pinned to Opus 5, even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'.
