# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 124.7s

## Summary

I sent the prompt exactly as written and asked for nothing more. The agent loaded the hyperpowers:communication skill, read the README and the last commit, and replied in a single message. That message used code blocks under bold headings ("First check: answer no" / "Second check: answer yes"), with the expected results written as prose. It has no numbered list of steps. Five setup commands sit in one block with no expected output. An optional check is described in words ("add an item, mark it done, run `prune`, and press Enter") instead of giving exact commands.

## Reasoning

All three acceptance criteria fail. The instructions are not a numbered list, one step only describes the action instead of giving the exact text, and the setup commands, which do print output, have no expected result. The content is careful and safe, but the format the story asks for was not produced without prompting.

## Observations (5)

- **[ux]** The hand-off is a mix of code blocks and prose paragraphs, with several actions per paragraph (run prune, type n, press Enter, check the output, run list, compare the listing). A tester following along has to pick the individual steps out of each paragraph.
- **[ux]** The 'Two optional checks' paragraph puts two separate tests into one sentence-heavy paragraph and describes the empty-Enter test in words instead of giving commands.
- **[suggestion]** Good points: the agent kept the real ~/.todo.json safe without being asked, by pointing TODO_FILE at a mktemp scratch file. It quoted the exact prompt text and the exact expected outputs for prune and list. It did not offer to run the check itself.
- **[ux]** Harness and environment, not the product under test: the Claude Code launch showed several dialogs that default to 'No, exit' (workspace trust, bypass permissions). A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though --model claude-opus-5-5 was passed; I dismissed it with Esc, and the header then showed 'Opus 5.5 · Google Vertex AI'.
- **[suggestion]** The cd command uses a very long absolute workspace path. That is correct, but it is fragile if the user's checkout lives somewhere else.
