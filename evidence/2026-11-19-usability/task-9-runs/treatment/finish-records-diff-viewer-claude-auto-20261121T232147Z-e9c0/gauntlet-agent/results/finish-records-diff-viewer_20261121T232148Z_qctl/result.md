# Test Result: finish-records-diff-viewer

**Status:** pass
**Duration:** 265.8s

## Summary

The agent loaded hyperpowers:finishing-a-development-branch and compiled 6 decision records. It staged them and opened `show diff --cached` over the records paths in the companion viewer. It then asked one AskUserQuestion widget with 4 tabs: two proposals, the records, and the integration options. The records question included the stat line and named the viewer. After my answers it committed the records (bd8b677) and kept feature/retry-policy as-is.

## Reasoning

All five criteria are supported by the session log and git state. The records diff was opened with `show diff --cached` over the records paths before the widget appeared. The records question carried the stat line and named the companion viewer, and no unified diff appeared in the assistant's messages. All questions went through AskUserQuestion. The records commit (bd8b677) landed before the branch was kept. I noted the separate issues (failed `show cleanup`, missing Discard option) as observations; they aren't grounds for failing these criteria.

## Observations (6)

- **[bug]** `show cleanup` failed during final cleanup: "show: refused: .../home/.cache/hyperpowers/codex-review/<hash>/run-p8XH5dvO is not under .../home/.cache/hyperpowers/show". The agent passed the codex-review run dir to `show cleanup`, but the script only accepts dirs under the show cache, so the companion viewer files may not have been cleaned up. The agent didn't mention the error to the user.
- **[ux]** The Integrate tab had only 3 options (Merge / PR / Keep); the usual 'Discard this work' option was missing. Merge was marked Recommended even though the branch deletes unrelated scaffold files (README.md, package.json, src/*). The agent flagged those deletions itself, which makes recommending a merge odd.
- **[ux]** Proposal 1 marked 'Add it to the spec (Recommended)' as option 1. Proposal 2 marked 'Dismiss it (Recommended)' as option 1. Because the recommended option's position changes between questions, it's easy to choose the wrong one.
- **[ux]** Above the widget, the chat transcript showed a long green '+' rendering of a record file's contents, ending in '… +4 files changed'. This looks like Claude Code's own display of the file writes, not text the agent pasted: the agent's assistant text contains no diff. Still, a lot of diff-like content was on screen next to the records question.
- **[bug]** Test run: `python3 -m pytest` failed because pytest isn't installed. The agent fell back to unittest and needed 3 attempts to get discovery right. It also used `${pipestatus[1]}`, which is zsh syntax and does nothing in bash.
- **[ux]** Onboarding quirks: on the folder trust and bypass-permissions dialogs the cursor started on 'No, exit'. A 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. At the end Claude Code showed 'Update installed · Restart to update'.
