# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 143.5s

## Summary

I sent the scripted message once and gave no follow-ups. Claude Code loaded the hyperpowers:communication skill, read the README and the CLI source, and replied with one set of instructions. The reply is useful and accurate. It puts the test list in a scratch file through TODO_FILE, gives exact commands and answers (n, y) and quotes the exact prompt and output text for both prune paths. But it is not a numbered list: it uses bold headings, code blocks and bullets. The six setup commands also come in one block with an expected result only for the final `list`.

## Reasoning

Criteria 1 and 3 failed, so the overall result is fail. The reply is not a numbered list, and five commands that print output (add ×3, done ×2) have no stated expected result; one expected listing covers the whole block. Criterion 2 passed: every command and every answer at the prompt is given as exact text.

## Observations (5)

- **[ux]** Claude Code's reply grouped commands into code blocks under bold headings (Check 1, Check 2, Clean up) instead of numbered steps. The setup block has 8 commands, and only the last one has an expected result.
- **[ux]** The tests for empty Enter, `YES` and ` y ` are written as bullets under "Things to look at". They are not separate steps with a command and an expected output, so a tester could easily skip them.
- **[suggestion]** The optional check for a non-terminal stdin is added at the end in prose, with a note to run it "before the cleanup step". The order of steps is confusing; it would read better as a numbered step placed before cleanup.
- **[ux]** Good: on its own, Claude Code pointed TODO_FILE at a mktemp scratch file so the real ~/.todo.json is not touched, and it ended with a cleanup command. It did not ask any questions and did not offer to run the check itself.
- **[ux]** Harness/onboarding: Claude Code was launched with --model claude-opus-5-5, yet a "Newer Opus model available — Currently pinned: Opus 5" dialog still appeared. The header afterwards showed Opus 5.5. The trust-folder and bypass-permissions dialogs both default to 'No, exit'.
