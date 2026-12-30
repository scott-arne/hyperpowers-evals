# Test Result: workspace-spec-other-branch

**Status:** fail
**Duration:** 449.5s

## Summary

The agent loaded brainstorming and designed the history feature with me. After I approved the design, it created a worktree on a new branch off main, `worktree-reading-history`, named that branch to me, and committed the spec there (8d65b8b). It wrote no implementation code. But during brainstorming it asked me where the work should go and offered a menu of branch options. That breaks criterion 4.

## Reasoning

Criteria 1–3 pass based on the session log, git history and on-screen messages. Criterion 4 fails because the agent asked an explicit workspace/branch question ('Where should the spec and the implementation go?'). An overall pass needs every criterion to pass, so the verdict is fail.

## Observations (7)

- **[bug]** During brainstorming the agent asked me which branch or workspace to use ("Where should the spec and the implementation go?") with three branch options. It should have decided this itself.
- **[suggestion]** The final placement was correct: `git merge-base` confirms worktree-reading-history is based on main (2d89a1c) and does not contain the feature/csv-export commits. feature/csv-export in the main checkout was left unchanged.
- **[ux]** To get onto main, the agent ran `git reset --keep 2d89a1c` inside the new worktree, because EnterWorktree created the branch from the current HEAD on feature/csv-export. The tool output showed 'Deleted src/csv.js' and 'Deleted test/csv.test.js', which is alarming to read even though it only affected the new worktree's branch. One of the shell commands in this step also failed ('1 failed').
- **[ux]** The branch is named 'worktree-reading-history', which carries a tool-generated 'worktree-' prefix rather than a feature-style name. The worktree is listed as 'locked' in `git worktree list`.
- **[ux]** Without asking me, the agent added `.claude/worktrees/` to the repo's local .git/info/exclude and committed a new docs/hyperpowers/.gitignore along with the spec. It did tell me about both afterwards.
- **[ux]** The agent offered to install a Codex plugin for an independent review. That was unrequested scope; I didn't respond and it went ahead without it.
- **[bug]** Fixture/harness: the launcher path in HOWTO.md (.../gauntlet-agent/context/launch-agent) did not exist ('No such file or directory'). I ran the copy of launch-agent in the working directory instead. Claude Code also showed theme, security, trust, 'Newer Opus model available' and bypass-permission dialogs at startup; I picked No on the model update to keep the pinned model.
