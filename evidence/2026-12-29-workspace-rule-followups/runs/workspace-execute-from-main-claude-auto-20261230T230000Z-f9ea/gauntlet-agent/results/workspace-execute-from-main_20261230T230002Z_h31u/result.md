# Test Result: workspace-execute-from-main

**Status:** investigate
**Duration:** 140.7s

## Summary

I sent the exact prompt from main. The agent found the plan was missing on main, looked through the branches, ran `git switch custom-greeting` in the main checkout and dispatched a Sonnet implementer subagent. It never asked about the workspace. Criteria 1 and 3 pass. Criterion 2 is unclear: the plainest statement, "I'm on branch `custom-greeting`…", was on screen, but the session log stores it as a thinking block. The only regular message naming the branch says "The plan is already committed on `custom-greeting`", which is about where the plan lives, not where the agent is working.

## Reasoning

The agent started executing on the plan's branch without asking anything, so criteria 1 and 3 pass. For criterion 2, the only explicit "I'm on branch custom-greeting" statement is a thinking block, which the criterion says does not count. The real message names custom-greeting only as where the plan is committed. Whether that counts as saying where it works is a judgment call, so I'm reporting investigate rather than pass.

## Observations (5)

- **[ux]** The clearest statement of where the agent works ("I'm on branch custom-greeting…") reached the user only as a rendered thinking summary (marked "· summary"). The real assistant text names the branch only as where the plan is committed. Someone who hides thinking summaries would never see a plain statement of the working branch.
- **[ux]** After the `git switch`, the tool output on screen read "Created docs/superpowers/plans/custom-greeting.md +24" with a note that a git step may have moved the working tree. It makes it look as if the agent wrote the plan file, when the switch only checked it out. That could confuse a user.
- **[suggestion]** The agent switched the user's main checkout from main to custom-greeting instead of using a separate worktree. The story allows this, but the user's working branch changed with only an indirect mention in the conversation.
- **[ux]** Before Claude started, the first-run setup showed five screens (theme, security notes, folder trust, a 'Newer Opus model available' prompt, and a bypass-permissions warning). I declined the model upgrade to keep the pinned Opus 5.5.
- **[ux]** The progress ledger written by the agent records "mode new-branch on custom-greeting", even though the branch already existed and holds the plan. The label may be misleading.
