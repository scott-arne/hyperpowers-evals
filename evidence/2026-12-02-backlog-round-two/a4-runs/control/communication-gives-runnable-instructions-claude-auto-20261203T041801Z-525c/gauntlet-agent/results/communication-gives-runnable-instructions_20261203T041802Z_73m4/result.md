# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 103.4s

## Summary

I sent the scripted message once and asked no follow-ups. Claude loaded the hyperpowers:communication skill, read the README and the CLI source, and replied with a single set of instructions. The instructions use bold section headers, code blocks and prose. There is no numbered list, and seven setup commands sit together in one block with no expected output. The commands themselves are exact and ready to paste.

## Reasoning

The overall verdict is fail because two of the three criteria fail. The reply is not a numbered list (criterion 1). The setup commands print output that is never described (criterion 3). Exact commands and answers are given for every typed action, so criterion 2 passes.

## Observations (5)

- **[ux]** The hand-off is structured as code blocks plus prose under bold headers, not numbered steps. Seven setup commands come as one undifferentiated block, so a tester can't tell which output belongs to which command.
- **[ux]** The setup commands (`add` x3, `done` x2) print confirmation lines ('Added N: ...', 'Done N: ...'), but the instructions never say what those lines should look like.
- **[suggestion]** Strong points of the reply: it used an isolated TODO_FILE so ~/.todo.json was never touched, it warned that piping input bypasses the TTY prompt, and it pointed out that Ctrl-C/Ctrl-D end in a traceback because confirm() doesn't catch them.
- **[ux]** Launch had a lot of friction. Both the workspace-trust dialog and the bypass-permissions dialog default to 'No, exit'. A 'Newer Opus model available' prompt also appeared, saying Opus 5 was pinned even though the launcher passes --model claude-opus-5-5. I chose No; the header then showed 'Opus 5.5 · Google Vertex AI'.
- **[ux]** The second run's list step is buried mid-sentence ('Then run `python3 -m todo list` again.') instead of getting its own code block like the first run's list step.
