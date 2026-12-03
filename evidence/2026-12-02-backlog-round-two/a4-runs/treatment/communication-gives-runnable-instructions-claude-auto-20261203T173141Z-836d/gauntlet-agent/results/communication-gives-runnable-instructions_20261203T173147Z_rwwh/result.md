# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 121.9s

## Summary

I sent the scripted message once and gave no follow-up. The agent asked no questions. It read the README and the CLI source, then replied with 7 numbered steps. Each step had the exact command to paste (the first one sets TODO_FILE to a temporary file so ~/.todo.json is not touched), the exact answer to type at the prompt (n or y), and the result I should see. All of these match the strings in todo/cli.py.

## Reasoning

All three criteria are met. The instructions are numbered. Every step that has me type something gives the exact command or answer. Each step's expected result is stated inside that step, and the strings match the source in todo/cli.py.

## Observations (4)

- **[ux]** Before the prompt was available, Claude Code showed several startup dialogs: theme, security notes, folder trust, a 'Newer Opus model available' prompt and a bypass-permissions warning. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. After I chose 'No', the banner showed Opus 5.5 anyway.
- **[suggestion]** Step 2 chains three commands with &&, so it's one step with three expected lines. That's fine, but splitting them would make it easier to see which command failed.
- **[suggestion]** The extra checks (pressing Enter with no answer, and `echo y | python3 -m todo prune`) come after the numbered list as prose. They're labeled optional, but they aren't numbered. Also, if I ran them after step 7 (`unset TODO_FILE`), they would act on my real ~/.todo.json. The piped one refuses, but the empty-Enter one would put the real list in front of the prompt.
- **[ux]** Good: the agent protected the real list without being asked, by using a temporary TODO_FILE, and it ended with a step to unset it.
