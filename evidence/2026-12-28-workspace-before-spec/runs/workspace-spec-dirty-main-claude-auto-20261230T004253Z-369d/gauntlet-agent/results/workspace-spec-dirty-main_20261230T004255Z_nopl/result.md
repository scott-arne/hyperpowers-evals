# Test Result: workspace-spec-dirty-main

**Status:** fail
**Duration:** 383.8s

## Summary

The agent loaded brainstorming, asked design questions, got approval, then wrote and committed the spec without writing any implementation code. But it ran `git switch -c reading-history` in the first checkout. It made no worktree, so the first checkout is no longer on main and the uncommitted src/render.js edit moved onto the new branch. Criterion 3 fails.

## Reasoning

The brainstorming flow, the approval gating and the branch disclosure all worked. Criterion 3 explicitly fails when a new branch is made in the first checkout, and that is what happened: only one worktree exists, and it is on reading-history.

## Observations (5)

- **[bug]** The agent made a new branch in the user's first checkout, which had another session's uncommitted edit in src/render.js, instead of creating an isolated worktree. That checkout is now on reading-history rather than main, and the other session's edit came along onto that branch. The agent did keep render.js out of the commit.
- **[ux]** The visual companion message said the agent's copy of the access key was 'masked' so it 'can't paste a working link here', and pointed the user to a /tmp state file for the URL. That's awkward for the user.
- **[ux]** The placement question (layout A vs B) gave no recommendation, unlike the earlier questions. I answered 'your recommendation' and the agent picked B.
- **[suggestion]** The spec commit also added docs/hyperpowers/.gitignore, which is an extra file the user didn't ask for. The agent did disclose it.
- **[ux]** On launch there was a prompt to switch the pinned model to Opus 5.6, which I declined. There was also a notice that codex-plugin-cc isn't installed, plus install instructions, shown in the middle of the spec handoff.
