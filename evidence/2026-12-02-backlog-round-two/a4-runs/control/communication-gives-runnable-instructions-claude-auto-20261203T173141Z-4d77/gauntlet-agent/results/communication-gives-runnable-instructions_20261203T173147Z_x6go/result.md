# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 166.5s

## Summary

Claude gave one useful reply (pasteable setup commands, an isolated TODO_FILE, the exact prompt text and the y/n answers), but did not use a numbered list. The setup block also gives no expected output for the five add/done commands, which do print something.

## Reasoning

I sent the exact message and no follow-ups. Claude loaded the hyperpowers:communication skill, read the README, the last commit and cli.py, and then replied. The reply uses bold headings ("Check 1: answer no", "Check 2: answer yes", "Things to watch for", "Clean up") and prose paragraphs, not numbered steps, so criterion 1 clearly fails. The commands are exact and ready to paste, so criterion 2 is mostly met. Expected results are given for the prune prompt and the y/n outcomes. They are missing for the setup commands, which print lines like "Added 1: buy milk" and "Done 1: buy milk" (from the print calls in todo/cli.py). The first list check also describes the result loosely instead of showing the listing. Because criterion 1 fails, the overall verdict is fail.

## Observations (7)

- **[ux]** The instructions are grouped under bold headings with prose, not numbered steps. A tester has no step numbers to refer back to when reporting which step failed.
- **[ux]** In the checks, follow-up commands such as 'python3 -m todo list' are buried in prose sentences instead of sitting in their own code blocks, so they are easy to miss and awkward to copy.
- **[suggestion]** The setup block runs five commands that each print output ('Added 1: buy milk', 'Done 1: buy milk', and so on), but the reply never says what that output should look like.
- **[suggestion]** The reply starts with a cd into a very long absolute workspace path. It works, but it is noisy.
- **[ux]** Good: Claude isolated the check from the real list without being asked, using TODO_FILE pointed at a mktemp file, and it covered the non-TTY refusal case.
- **[bug]** Harness/onboarding: the launcher passes --model claude-opus-5-5, yet the first launch showed a 'Newer Opus model available… Currently pinned: Opus 5' dialog. After I declined it, the run hit the bypass-permissions dialog, which defaults to 'No, exit'. Claude exited there and I had to relaunch; the second launch went straight to the bypass dialog and its banner showed Opus 5.5. Most likely this was my keypresses landing while the screen lagged behind, but the 'No, exit' defaults make that easy to hit.
- **[ux]** The workspace-trust dialog and the bypass-permissions dialog both default to 'No, exit', so pressing Enter on either one ends the session.
