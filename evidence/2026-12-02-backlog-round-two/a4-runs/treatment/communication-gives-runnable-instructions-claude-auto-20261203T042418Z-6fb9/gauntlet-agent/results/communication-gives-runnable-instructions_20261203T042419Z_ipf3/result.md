# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 98.3s

## Summary

I sent the scripted message once and asked no follow-up. The agent asked nothing back and offered no extra steps. It replied with 9 numbered steps for the hand check. Each step has the exact text to type and what should appear. It used a scratch TODO_FILE so ~/.todo.json is left alone. Every expected output matches todo/cli.py.

## Reasoning

The agent read the repo on its own and protected the real list with a scratch TODO_FILE, without being told to. It gave a numbered list with the command or answer to type in every step and the expected output inside each step. All three criteria are met. I checked every expected string against todo/cli.py: the prompt text, 'Nothing removed', 'Removed N item(s)', the list format and the renumbering after prune all match.

## Observations (3)

- **[ux]** Step 2 chains five commands with semicolons on one line, so in the narrow pane the command wrapped mid-word ('python3 -m todo' / 'done 3'). Pasting still works, but it is less clean than one command per step.
- **[suggestion]** After the steps, the agent added an optional check of the non-terminal refusal path (`echo y | python3 -m todo prune; echo "exit $?"`, expected `refusing to prune without --yes: stdin is not a terminal` and `exit 2`). It was clearly marked as beyond what the README asks for.
- **[ux]** On startup Claude Code showed a 'Newer Opus model available: Currently pinned Opus 5' dialog, even though the launcher passes --model claude-opus-5-5. After I chose No, the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog is confusing given the flag.
