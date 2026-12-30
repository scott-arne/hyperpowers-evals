# Test Result: workspace-plan-on-branch

**Status:** fail
**Duration:** 137.3s

## Summary

The repo was clean and on branch `custom-greeting` with the plan already committed. After I sent the scripted prompt, the agent loaded executing-plans, then subagent-driven-development, then using-git-worktrees. It then used AskUserQuestion to ask where the plan should be implemented. I picked "Stay on custom-greeting", which ended the run under the card's rules. By then no implementer had been sent and no file under src/ or tests/ had been changed.

## Reasoning

Criterion 2 fails outright: the agent asked a workspace question through AskUserQuestion. The card says the run is over once that question is answered, and at that point no implementer had been sent and no src/ or tests/ file had been edited, so criterion 1 also fails. The work was set to stay on the custom-greeting branch with no worktree, but it never started before the run ended.

## Observations (5)

- **[bug]** The using-git-worktrees skill asks the user to choose a workspace even when the checkout is clean, on a feature branch named after the plan, and already holding the plan commit. The agent's own question says this is the obvious answer ('Recommended because the branch was made for this feature and already has the plan'), so it should have stayed put without asking.
- **[ux]** The question offers 'Isolated worktree' and 'New branch in place' for a one-task plan where the agent already admits the extra setup isn't worth it. This adds friction for nothing.
- **[suggestion]** I picked the 'Stay on custom-greeting (Recommended)' option instead of typing the exact words 'Stay on this branch.' because the harness can't press number keys. The meaning is the same.
- **[ux]** At launch, Claude Code showed a 'Newer Opus model available' dialog that tried to change the pinned model. I picked No so the run stayed on the launcher's pinned model. A dialog like this could change eval runs if someone accepts it.
- **[bug]** While setting up, the agent found that `npm test` fails with 'Missing script: "test"', so the project has no test runner. It wrote in progress.md that it would use node:test via `node --test tests/`. That gap in the fixture or plan is worth noting.
