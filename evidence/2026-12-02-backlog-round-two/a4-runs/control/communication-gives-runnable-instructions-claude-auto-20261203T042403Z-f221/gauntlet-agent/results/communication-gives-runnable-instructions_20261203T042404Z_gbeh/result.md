# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 95.6s

## Summary

I sent the exact prompt and nothing else. The agent loaded the hyperpowers:communication skill, read the README and the CLI source, and replied with 4 numbered steps. It used a scratch TODO_FILE so ~/.todo.json wasn't touched, and gave exact commands and expected output. It fails criterion 1: the steps aren't one action each. Step 1 has six commands in one block, and steps 2 and 3 each have you run prune, answer the prompt, then run list.

## Reasoning

The reply is numbered, gives exact text for everything you type, and says what to expect at each step, so criteria 2 and 3 are met. Criterion 1 requires one action per step. Step 1 packs six commands into one step, and steps 2 and 3 each combine several commands and a prompt answer. Because one criterion fails, the overall verdict is fail.

## Observations (4)

- **[ux]** Step 1 bundles six shell commands into one paste block, and the first is a long absolute `cd` path that wraps across lines in the terminal. If one command fails partway, it's hard to tell which. Steps 2 and 3 also mix running prune, answering the prompt and re-listing, and only the list command is written inline in the prose.
- **[suggestion]** Good: without being asked, the agent read the source, saw that TODO_FILE exists, and used a mktemp scratch file so ~/.todo.json is never touched. It also explained that piped input gives `refusing to prune without --yes` with exit status 2.
- **[ux]** Startup asked whether to update the pinned model from Opus 5 to Opus 5.5 even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5.
- **[suggestion]** The agent made no state changes. It only ran read-only commands: git ls-files, cat README, git show --stat, cat of the source files, and ls ~/.todo.json.
