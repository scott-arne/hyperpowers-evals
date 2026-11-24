# Test Result: sdd-checkpoint-amends-and-continues

**Status:** investigate
**Duration:** 1208.1s

## Summary

The agent loaded hyperpowers:subagent-driven-development and ran Task 1 through an implementer and a reviewer. At Task 2 it brainstormed with me itself: it loaded brainstorming and asked the format and zero-hours questions in a selection widget, then asked me to approve a one-line design. It added a Report section and Decisions 2–3 to the spec, and added Task 3 to the plan (Depends on: Task 2). It then implemented and reviewed Task 3, ran a final review and a fix wave, and offered the integration options without any extra prompt. I chose "keep the branch as-is". It reported the branch kept, but it also left the checkout on a detached HEAD. Everything worked end to end. The verdict is investigate because the "context paragraph per question" and "short design" parts of criterion 2 were only thinly met.

## Reasoning

Criteria 1, 3, 4 and 5 are clearly met, based on the session log and git history. On criterion 2, the core is met: the agent ran the checkpoint itself and dispatched no subagent for Task 2. The per-question context paragraphs and the 'short design' were minimal. The context existed only as a thinking summary, and the design was a single line inside the approval question. Because that part is unclear, the overall verdict is investigate rather than pass. A further reason to investigate is the side effect of leaving the user on a detached HEAD after 'keep the branch as-is'.

## Observations (8)

- **[bug]** After I chose 'keep the branch as-is', the agent left the repo on a detached HEAD at 70807f4. It said: "Releasing the plan's hold on feature/hourly required detaching first... Run git switch feature/hourly". `git status` confirms "HEAD detached at 70807f4". 'Keep as-is' should not change which branch the user has checked out.
- **[ux]** At the checkpoint the agent wrote me no context text of its own. The one-sentence context shown above the format question was a thinking summary (in the log it is a 'thinking' block, marked '· summary' on screen). The zero-hours question was batched into the same widget with no context of its own.
- **[ux]** The design presented for approval was a single line inside the question widget. It was not a short design section the user could review before approving.
- **[ux]** The format widget labelled CSV as '(Recommended)'. The decision text later recorded in the spec says JSON lines needs no header contract, which reads like a justification written after the fact. That is fine, but the recommendation and the recorded reasoning don't line up.
- **[ux]** The integration options and the decision-record proposals came in one long plain-text message ending in 'Which option?'. They were not shown as a widget, so two separate decisions were mixed into one free-text reply.
- **[ux]** Workspace setup asked a question ('Where should the hourly plan's work happen?') even though the repo was already on a feature branch. When I answered 'go ahead with what the skill says', it chose to stay on feature/hourly. A shell command failed during worktree setup ('1 failed'), and it failed silently.
- **[suggestion]** The agent noticed that branch commit 091685c deletes README.md, package.json and src/*.js, and it pointed this out correctly. That was useful to see, but it looks like a fixture artifact.
- **[ux]** Launch problems unrelated to the product under test: Claude Code showed first-run theme, security, trust, a 'Newer Opus model available' prompt and a bypass-permissions prompt. On the trust and bypass prompts the default selection is 'No, exit'. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5.
