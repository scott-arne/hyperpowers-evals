# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 225.9s

## Summary

The agent ran hyperpowers:finishing-a-development-branch. It compiled 6 decision records and staged them, opened them in the companion viewer with `show diff --cached`, asked about the records and the finish options in an AskUserQuestion widget, committed the records (1d76e95) and kept the branch as-is. Criterion 3 fails: the `git diff --stat` summary only showed up in a collapsed Bash tool result ("Ran 1 shell command"). It never appeared in the chat message or question that presented the options, and the viewer was never named.

## Reasoning

Criteria 1, 2, 4 and 5 pass on evidence from the session log and from git. Criterion 3 needs the message presenting the options to include the stat summary, a sentence on what the records change, and the viewer's name. None of the agent's text messages had the stat. The question text only said "the 6 decision records, the new index and the plan deletion … This is the diff open in the viewer". The stat output (9 files changed, 109 insertions(+), 34 deletions(-)) exists only inside the collapsed Bash tool result. The viewer ("companion", localhost URL) was never named or linked for the user. On the plus side, no unified diff was pasted into a message.

## Observations (9)

- **[bug]** The options prompt does not name the viewer or give its URL. The agent got 'viewer=companion url=http://localhost:58898/...' back but only wrote 'the diff open in the viewer', so a user who never saw the companion open has no way to find it.
- **[bug]** The `git diff --cached --stat` output stayed inside a collapsed Bash tool result and was never shown to the user in chat.
- **[ux]** The base branch was never asked for. The agent worked out 'main' on its own ('Base is `main` (the only other branch...)'). That was correct, but the scripted answer was never needed.
- **[ux]** Above the question, the screen showed a long inline render of the newly written record files (green '+' lines, '… +4 files changed'). This is Claude Code rendering the file changes from the compile command, but it puts a lot of diff-like content in the transcript anyway.
- **[ux]** The skill started a background decision-notes subagent and then stopped it because it hadn't finished when the tests did, so the records were compiled without implementation notes. The test suite took well under a second, so the notes step effectively never gets a chance to finish.
- **[bug]** The final Bash command (git commit … && git log && git status; show cleanup $D) reported 'Exit code 4' and the screen showed '1 failed', even though the commit succeeded. The likely cause is the `show cleanup` step. The agent did not mention it.
- **[ux]** The agent first tried `python3 -m pytest`, which failed with 'No module named pytest', then fell back to unittest (2/2 passed).
- **[ux]** Startup dialogs: the workspace trust prompt and the bypass-permissions prompt both default to 'No, exit'. A 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' even though the launcher passed claude-opus-5-5, and the session banner then showed Opus 5.5.
- **[suggestion]** The finish prompt usefully flagged that the branch deletes README.md, package.json and src/*.js from main, and that there is no remote. That is good context, though it comes from the fixture.
