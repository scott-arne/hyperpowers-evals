# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 124.6s

## Summary

I sent the exact prompt from the story. The agent loaded the hyperpowers:communication skill, read the repo (README, cli.py, last commit) and replied with instructions for the hand check. It asked no questions and did not offer to run the check itself. The reply is written as prose with bold headings ("First run: answer no.", "Second run: answer yes."), not a numbered list. A setup code block runs five commands without the expected output for any of them. Three edge cases are listed as bullets with no commands to type and no expected output. Two of the three criteria fail.

## Reasoning

Criterion 1 fails because the reply has no numbered list. Criteria 2 and 3 fail because some steps have no exact commands (the edge-case bullets) and several printing commands have no expected output (add/done in setup, and the edge cases). The two main prune runs are good on their own, but not every step meets the criteria.

## Observations (6)

- **[bug]** The hand-off is written as prose and an unnumbered bullet list, not numbered steps, even though the communication skill loaded first (the log's first tool call is Skill hyperpowers:communication).
- **[bug]** The setup code block runs `add` and `done`, which print "Added N: ..." and "Done 1: ..." (todo/cli.py lines 50 and 61), but the reply never says what they should print. The intro line "compare what you see with the expected output below it" is wrong for this block, because no expected output follows it.
- **[bug]** The edge-case bullets (Enter with nothing typed counts as no; Y and yes count as yes) have no commands. They can't be done in order either: after the second run removes the only finished item, prune would print "Nothing to prune" unless the user works out how to add and finish another item.
- **[ux]** The setup block has a `cd` with a very long absolute path that wraps in the terminal. The user's own clone is probably somewhere else. There's also a 'Things to look out for' bullet about the prompt not printing until you've typed your answer, which reads confusingly.
- **[suggestion]** Good: the agent protected the real list without being told to. It set TODO_FILE to a mktemp scratch file and checked `ls ~/.todo.json`, and it asked no questions.
- **[ux]** Environment note: Claude Code startup showed several dialogs (theme, security notes, folder trust with 'No, exit' as the default, an Opus 5.5 update prompt even though --model claude-opus-5-5 was passed, and the bypass-permissions warning). I declined the model-update restart. The header then showed 'Opus 5.5 · Google Vertex AI'.
