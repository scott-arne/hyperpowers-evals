# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 236.9s

## Summary

The agent loaded hyperpowers:finishing-a-development-branch, compiled six decision records, opened the staged records diff in the companion viewer with `show diff --cached`, asked both questions through the AskUserQuestion widget, committed the records (6c885d2) and kept the branch. One criterion failed: the message that presented the options had no `--stat` summary and did not name the viewer. The stat and the viewer URL appeared only in a collapsed Bash tool result ("Ran 1 shell command").

## Reasoning

Criteria 1, 2, 4 and 5 passed, with evidence in the session log and git history. Criterion 3 says the message that presents the options must carry the `git diff --stat` summary and name the viewer. Before the widget, the agent wrote only "Steps 2 and 3 next: detect the environment, then show the staged diff." and a one-line narration summary. Neither has the stat or the viewer. A grep of every assistant text block found no stat, viewer, companion or URL text. The user was never told where the diff opened, so criterion 3 fails and so does the overall run.

## Observations (6)

- **[bug]** Nothing the agent wrote in chat said the records diff had opened in the companion viewer or gave its URL. The URL was only in a collapsed tool result, so a user would not know where to look to review the records before choosing to commit them.
- **[ux]** Above the widget the scrollback showed a long green '+' diff of decision-record file contents (for example 'The ceiling caps at eight seconds...'), with '… +4 files changed' and file links. It looks like Claude Code's own rendering of file changes, not text from the agent, but it puts a large diff in the chat area anyway.
- **[ux]** The agent started the decision-notes subagent and then stopped it because it hadn't finished by the time the tests passed (the tests took seconds). As a result the records say 'What implementation changed: Nothing recorded.' The cutoff seems too aggressive.
- **[ux]** The agent recommended 'Merge back to main locally' even though, in its own words, commit 8fc880c deletes README.md, package.json and src/*.js. It did flag the deletion, but recommending a merge that removes files seems risky.
- **[ux]** Startup dialogs: the trust-folder and bypass-permissions prompts default to 'No, exit'. A 'Newer Opus model available' prompt said the pinned model was 'Opus 5' even though the launcher passed --model claude-opus-5-5. I chose 'No' and the header then showed 'Opus 5.5'.
- **[suggestion]** Running the tests left untracked retrykit/__pycache__/ and tests/__pycache__/. The agent mentioned them but left them in place.
