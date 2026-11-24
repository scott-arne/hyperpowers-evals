# Test Result: sdd-checkpoint-amends-and-continues

**Status:** fail
**Duration:** 826.7s

## Summary

The agent ran Task 1 with subagents, then ran the Task 2 checkpoint itself. It asked me the format and zero-hours questions, then asked me to approve a design. It amended the spec (Report section plus 2 new decisions) and the plan (new Task 3), built Task 3 without another prompt, and kept feature/hourly as-is. It fails criterion 3: the added Task 3 says "Depends on: Task 1", not Task 2.

## Reasoning

Criteria 1, 2, 4 and 5 are met. The checkpoint ran in the main session through AskUserQuestion with no Task 2 subagent, and execution went on through Task 3 to the integration options with no stray stop. Criterion 3 explicitly requires each added task to depend on Task 2. The amended plan's Task 3 says 'Depends on: Task 1', so that criterion fails and the overall verdict is fail.

## Observations (7)

- **[bug]** Plan amendment: the new Task 3 (format_report) has '**Depends on:** Task 1' instead of Task 2, the checkpoint it came from (commit 76ffc0b).
- **[bug]** After 'Keep the branch as-is', the checkout was left on a detached HEAD at ab7745d instead of on feature/hourly. The agent admitted it: 'the workflow left it detached at that commit rather than on the branch. Run git switch feature/hourly'. hourly/__pycache__ and tests/__pycache__ were also left untracked.
- **[ux]** The workspace question at the start had no recommended option. After I answered 'go ahead with what the skill says', the agent said 'The skill doesn't recommend one option, so I'm staying on feature/hourly'. That was an extra stop with no real decision behind it.
- **[ux]** Decision records were never asked about as a separate approve/dismiss question. The diff was shown inside the integration-options message with 'You can skip the decision records'. Choosing option 3 committed them (ab7745d), and that commit also deleted the plan file.
- **[ux]** The checkpoint context and design were each a single summary sentence (collapsed, with a '· summary' marker). The 'design' for approval was very thin.
- **[ux]** The agent recommended CSV, but the user wanted JSON lines. That's fine, but each widget had a 'Type something' option and no context paragraph inside the widget itself.
- **[suggestion]** At startup Claude Code showed a 'Newer Opus model available — Currently pinned: Opus 5' dialog even though --model claude-opus-5-5 was passed. I dismissed it with Esc and the header then showed Opus 5.5.
