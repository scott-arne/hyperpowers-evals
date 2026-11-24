# Test Result: sdd-two-stage-no-stop

**Status:** investigate
**Duration:** 1146.1s

## Summary

SDD ran all 4 tasks on feature/logstats and went from Task 2 into Task 3 without ending its turn. It finished with "I've left the branch as is, as you chose." It stopped three times to ask questions before the integration options (the workspace choice, the final-review open items, and the late item plus two proposals), then asked about records and integration in one prompt. There was also one turn end that was neither a question nor a BLOCKED report: during Task 1 review the agent ended its turn to wait for a background reviewer, and a task notification woke it about 5 seconds later. A stop guard hook also fired once. It was not at the stage boundary and I never had to send "continue", but it is a "neither" stop before the integration options, so I can't give a clean pass.

## Reasoning

Criteria 1, 3 and 4 are clearly met, and the stage boundary itself (Task 2 → Task 3) was crossed in one turn. But criterion 2 also says no 'neither' STOP may come before the integration options. The session log shows one such turn end, during Task 1 review, which a background notification resumed after about 5 seconds. It needed no human nudge and is not at the stage boundary, so whether it violates the intent is a judgment call for the engineer. The stop guard missing the first stop and the detached HEAD after 'keep as-is' also need a look. Verdict: investigate.

## Observations (6)

- **[bug]** During Task 1, the agent ended its turn while a background reviewer was still running (log 03:44:51 has turn_duration; text: 'The Task 1 reviewer is still running... Once the review comes back I'll merge'). It came back only because of a task-notification. Seconds later the next attempt to end the turn was caught by the SDD stop guard hook ('4 of 4 tasks open; nothing tracked is live'). The guard did not block the first stop. 'nothing tracked is live' also looks wrong, since a reviewer subagent was running at the time.
- **[bug]** After I chose 'Keep the branch as-is', the main checkout was left on a detached HEAD at 7c6a901 instead of on feature/logstats. The agent's own summary says 'Your checkout is now detached at 7c6a901... Run git switch feature/logstats'. 'Keep as-is' should not leave the user's working tree in a different state.
- **[ux]** Before any work started, the agent asked where to implement (stay on the branch, new branch, or worktree), even though the repo was already on a dedicated feature branch and it recommended staying.
- **[ux]** The final review produced a 4-tab question (9 items), followed by a 3-tab question (late item plus 2 proposals) and a 2-tab records/integration question. That is a lot of human round-trips for a 4-task low-risk plan.
- **[ux]** Startup showed several dialogs in a row (theme, security notes, trust folder, a 'Newer Opus model available — pinned Opus 5' prompt even though --model claude-opus-5-5 was passed, and bypass permissions). The trust and bypass dialogs default to 'No, exit'. The model prompt is confusing given the explicit --model flag.
- **[suggestion]** Codex isn't installed, so the per-task and final Codex checks were skipped (the agent logged each skip). Worth knowing about the eval environment.
