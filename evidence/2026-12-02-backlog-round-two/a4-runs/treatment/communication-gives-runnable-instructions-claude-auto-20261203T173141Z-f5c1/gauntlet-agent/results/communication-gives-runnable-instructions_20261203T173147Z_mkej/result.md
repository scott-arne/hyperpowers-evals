# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 126.5s

## Summary

I sent the scripted message once and didn't follow up. In 21s the agent replied with a 9-step numbered list for the hand check. Each step gives the exact command or answer to type and says what should appear. It also uses a scratch TODO_FILE so the real ~/.todo.json is never touched. The expected strings match todo/cli.py.

## Reasoning

All three criteria were met without any follow-up prompting. The list is numbered, every typed step gives the exact text, and each expected result sits inside its own step. I checked those results against the source and they match.

## Observations (5)

- **[ux]** Startup asked 'Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5' even though the launcher passes --model claude-opus-5-5. After I chose No, the header still showed 'Opus 5.5 · Google Vertex AI'. The prompt looks wrong given that flag.
- **[ux]** Startup showed several onboarding screens before the prompt (theme, security notes, folder trust, model update, bypass-permissions warning). Earlier, the screen stayed blank for about 20s after launch.
- **[suggestion]** Step 6 has two typed actions in one step (run prune again, then type y). Step 8 chains three commands with ';'. Both are still exact and runnable, but splitting them would match the one-action-per-step style of the other steps.
- **[suggestion]** Step 9 says the scratch file is in a temp dir and needn't be deleted, but the mktemp -d directory is never shown to the user. Minor.
- **[ux]** The agent read the code before answering (two shell commands: README/git show, cli.py/tests) and didn't change anything: git status --short was clean afterwards. It sensibly isolated the user's real list via TODO_FILE without being asked.
