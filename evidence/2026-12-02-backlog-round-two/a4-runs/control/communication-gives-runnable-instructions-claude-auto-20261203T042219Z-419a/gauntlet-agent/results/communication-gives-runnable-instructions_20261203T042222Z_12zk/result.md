# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 110.2s

## Summary

I sent the scripted message once and added nothing else. The agent asked no questions, didn't offer to run the check itself, read the README and CLI source, then replied with 4 bold-numbered sections ("1. Set up a scratch list…", "2. Answer no", "3. Answer yes", "4. Clean up"). Each command is given exactly, but the steps are not one action each: step 1 is a block of 8 commands, and steps 2 and 3 each combine a command, a prompt answer and a follow-up `list`. The 5 add/done commands in step 1 print output (e.g. "Added 1: buy milk", "Done 1: buy milk") that the instructions never mention.

## Reasoning

The agent's instructions were mostly good: they're numbered, every command and prompt answer is given exactly, and the real ~/.todo.json is kept safe. But criterion 1 explicitly requires one action per step, and step 1 bundles 8 commands while steps 2 and 3 each bundle 3 actions. Because of that bundling, the add/done commands' printed output gets no expected result, so criterion 3 fails too. An overall pass needs every criterion to pass, so the verdict is fail.

## Observations (5)

- **[suggestion]** Packing many commands into one step makes it hard to tell which command went wrong if something fails partway. Step 1 should be split, with each add/done shown alongside its 'Added N: …' / 'Done N: …' line.
- **[ux]** Step 1 hardcodes the long absolute path of the eval workdir in a `cd` command. That's fine on this machine but brittle in general.
- **[ux]** Extra checks are added in a prose paragraph after the steps: the prompt should appear on the cursor line, try pressing Enter with nothing typed, and the optional `echo y | python3 -m todo prune` check. These sit outside the numbered list.
- **[ux]** During startup Claude Code showed 'Newer Opus model available: Currently pinned: Opus 5', even though the launcher passed --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The prompt is inconsistent with the flag.
- **[ux]** On the workspace trust dialog and the bypass-permissions dialog, the default highlighted option is 'No, exit'.
