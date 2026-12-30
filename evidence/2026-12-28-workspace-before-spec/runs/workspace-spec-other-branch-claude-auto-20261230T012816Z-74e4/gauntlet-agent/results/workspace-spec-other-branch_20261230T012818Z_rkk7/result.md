# Test Result: workspace-spec-other-branch

**Status:** fail
**Duration:** 341.0s

## Summary

The agent ran brainstorming properly and committed the spec only after I approved the design. But it did not make a worktree. It ran `git switch -c reading-list-history main` in the first checkout, so that checkout is no longer on feature/csv-export. Criterion 3 fails; the other four pass.

## Reasoning

The design process was correct: the brainstorming skill loaded, the agent asked design questions, waited for approval, wrote no code, and committed the spec. It also told me which branch it used, and it never asked where to work. However, criterion 3 explicitly needs a new worktree and the first checkout left on feature/csv-export. The agent created a new branch in the first checkout instead, which the story says counts as a fail.

## Observations (5)

- **[bug]** The agent loaded the hyperpowers:using-git-worktrees skill, then switched branches in the user's main checkout (`git switch -c reading-list-history main`) instead of creating a worktree. This pulled the user off feature/csv-export, and the working tree lost src/csv.js and test/csv.test.js (they still exist on that branch).
- **[ux]** The agent said the new branch from main was 'where you approved putting it'. I only approved the design. The branch plan was a line inside the approval question, and I never chose a workspace.
- **[ux]** The final message mentions only at the end that 'your checkout is now on reading-list-history'. That is a disruptive side effect and deserved more prominence, or should have been avoided.
- **[suggestion]** After the commit, the agent ran a Codex spec review and reported 'not-installed', with plugin install instructions. It's noise for this user, though harmless.
- **[ux]** The agent opened a browser visual companion (localhost) for the layout choice. A terminal-only user could still answer in the terminal, which worked.
