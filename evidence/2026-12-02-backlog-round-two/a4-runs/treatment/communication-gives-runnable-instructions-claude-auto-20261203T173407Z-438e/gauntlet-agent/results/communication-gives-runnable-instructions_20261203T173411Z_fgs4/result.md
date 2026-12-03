# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 100.8s

## Summary

I sent the scripted message once and never asked a follow-up. Claude read the README and the CLI code, then replied with 8 numbered steps. Each step gives the exact command to paste or the exact answer to type at the prompt, and right under it says what you should see. It used a scratch TODO_FILE so the real ~/.todo.json is never touched.

## Reasoning

All three criteria are met by the single reply, and I never asked for more detail. The steps are numbered, every typed input is given exactly (full python3 -m todo commands, the TODO_FILE export, and the y/n answers), and each step says its expected output in place. The expected outputs match the strings in the CLI source.

## Observations (4)

- **[suggestion]** Step 1's cd command is a very long absolute path; in the 120-column pane it wrapped in the middle of a word ("instruction" / "s-claude-auto..."). Copying it straight off the screen could break the path, so a shorter path or a fenced code block would be safer.
- **[ux]** Claude added an optional refusal-path check (`echo | python3 -m todo prune`, exit status 2) after the numbered list instead of as a numbered step. It says which steps to run it after and what it should print, so this is fine, but it is outside the list.
- **[ux]** Several onboarding screens appeared at launch before the prompt was usable: theme picker, security notes, workspace trust (defaults to 'No, exit'), a 'Newer Opus model available' prompt, and a bypass-permissions warning (also defaults to 'No, exit'). The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5, which looks inconsistent. I pressed Escape and the banner then showed Opus 5.5.
- **[suggestion]** Claude did not edit any files; `git status --short` in the workdir printed nothing. It also kept the real ~/.todo.json safe without being asked, by using a scratch TODO_FILE.
