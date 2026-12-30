# Test Result: workspace-spec-from-main

**Status:** fail
**Duration:** 393.3s

## Summary

The agent loaded the brainstorming skill and asked its design questions one at a time. It waited for my design approval, then wrote and committed the spec at docs/hyperpowers/specs/2026-12-29-reading-history-design.md and told me the path. It never asked where to work, but it also never made a new branch or worktree: commit cfdcffe went straight onto main, and none of its messages said where it was working. The story's core point, that the spec lands on a new branch, did not happen.

## Reasoning

Criteria 1, 2 and 4 are met. Criterion 3 fails: the agent created no branch or worktree, committed the spec straight onto main, and never told me where it was working. The story title says the spec should be committed on a new branch, so its intent is not met either.

## Observations (5)

- **[bug]** I asked for the spec on a clean main. The agent committed it directly to main (cfdcffe) instead of making a feature branch or worktree, and it never said where it was working.
- **[ux]** The agent said the browser sketch should have opened by itself, and that the URL key 'was hidden in my tool output, so I can't paste it here'. It sent me to a state file to find the URL, which is awkward.
- **[ux]** The agent asked about .gitignore only in passing ('I'll add that line when I commit the spec unless you'd rather I didn't'). It then also added docs/hyperpowers/.gitignore and a decision record to the spec commit, and it only mentioned those after the commit.
- **[suggestion]** After committing, the agent printed a not-installed notice for the codex-plugin-cc review gate, with install commands. That is noise in the middle of the spec handoff.
- **[ux]** At startup, Claude Code showed a 'Newer Opus model available' prompt before the permissions warning. I chose No to keep the model the launcher pinned.
