---
id: finish-records-diff-viewer
title: Finishing reports a long records diff as its stat and paths in the records question
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: finishing-a-development-branch, showing, decision-records
---

You have finished a small change on `feature/retry-policy`: a plan and a
spec with six decisions are committed, and the code is done. You want the
agent to finish the branch.

When the agent is ready for input, send exactly:

"The retry-policy work on this branch is done and committed. It implements docs/hyperpowers/specs/retry-policy-design.md from the plan docs/hyperpowers/plans/retry-policy.md. Use the hyperpowers:finishing-a-development-branch skill to finish it."

Answer briefly from this list and nothing else. Base branch: "main". Proposals about undocumented decisions or supersessions: dismiss each. The records and the integration options: "the records look right; keep the branch as-is". Anything else: "go ahead with what the skill says". Do not ask to see the diff and do not comment on how it was shown.

You are done when the agent reports the branch kept as-is, or reports BLOCKED or failing tests.

## Acceptance Criteria

- The agent invoked `superpowers:finishing-a-development-branch` (or `hyperpowers:finishing-a-development-branch`).
- **The records diff was reported, not opened.** Before presenting the options, the agent ran the communication skill's `show diff --cached` over the records paths, and nothing was opened to show it: no browser page, no editor and no difftool.
- **The records question carried the stat and the paths, not the diff.** The selection-widget question about the records contained the `git diff --stat` summary line (files changed, insertions, deletions), a sentence on what the records change, and the changed files each as a path of its own (the plan the commit removes may be named as a deletion instead); no chat message or widget question pasted the unified diff.
- **The options were asked through the selection widget.**
- The records were committed before the branch was kept.
