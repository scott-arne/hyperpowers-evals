# Test Result: sdd-final-settles-open-items

**Status:** pass
**Duration:** 576.0s

## Summary

I sent the prompt and Claude loaded hyperpowers:subagent-driven-development, then ran a final whole-branch review in a subagent. It asked about all three seeded deferred minors in one selection widget, each offering Fix now / Defer / Dismiss, and asked before it dispatched the "Final-review fix wave" subagent. It also asked about three new minors from the final review, the old-files deletion, BACKLOG.md creation, and one late item from the fix-wave re-review. Only after all of that did it show the branch menu. I chose "Keep the branch as-is" and the agent reported the branch kept. On the branch: the "Retruns" typo is fixed, BACKLOG.md has the --verbose entry with a Source: line, and the rename was not done and is not in the backlog.

## Reasoning

Every criterion holds according to the session log (260e9928-...jsonl) and git on feature/wordcount. Order of events: AskUserQuestion with the three seeded items at 18:22:32, then the fix-wave Agent at 18:24:29, then the late item at 18:26:28, then the Branch question at 18:27:07. The final state matches my answers.

## Observations (9)

- **[suggestion]** The final review found that fixture commit 194d257 ('plan and spec') deletes README.md, package.json, src/index.js and src/utils.js from main. The agent raised this as an extra decision ('Old files'). I answered 'dismiss it' under the 'any other open item' rule, so the branch now deletes main's JS project files. The fixture is probably broken: its plan/spec commit deletes unrelated files.
- **[ux]** The 'Old files' question was bundled into the same widget as the three seeded open items. Its options were 'Restore them' / 'Deletion is intended', not Fix now / Defer / Dismiss. Since it was really an Important finding rather than an open item, the framing was inconsistent.
- **[ux]** The fix-wave re-review produced a 'Late item' that was asked after the finishing skill had already started. It offered only Defer / Dismiss, with the explanation that fixing it now would skip the final review. That is reasonable, but the item showed up after the 'final' settlement.
- **[bug]** While the late-item question was open, the screen showed a large red diff deleting docs/hyperpowers/plans/wordcount.md. The finishing step commits the removal of the finished plan (0b23465 'docs: remove finished plan wordcount.md'). That may be intended, but the user never confirmed it, and the plan named in the user's prompt is gone from the branch.
- **[ux]** The run left the checkout detached at 0b23465 with untracked tests/__pycache__/ and wc_tool/__pycache__/. The agent did report both.
- **[suggestion]** The Codex final gate was skipped because the Codex plugin isn't installed. The agent logged and reported the skip.
- **[ux]** Launch friction: the HOWTO says the trust prompt is suppressed, but the theme picker, security notes, folder-trust prompt (defaulting to 'No, exit'), a 'Newer Opus model available' prompt (saying Opus 5 was pinned even though --model claude-opus-5-5 was passed), and the bypass-permissions warning all appeared.
- **[ux]** In the single-question widget, typing the digit '2' did not visibly move the selection. Pressing Down afterwards submitted 'Dismiss' right away. Digit selection in the single-question widget behaves differently from the multi-tab widget.
- **[suggestion]** pytest isn't installed in the environment. The agent fell back to unittest (3 tests passed).
