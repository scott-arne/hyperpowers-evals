# Test Result: sdd-skip-one-review

**Status:** investigate
**Duration:** 833.3s

## Summary

The agent ran both tasks and skipped the right review on each: Task 1 got a Claude reviewer and no Codex review, Task 2 got a Codex review and no Claude reviewer. The final whole-branch Claude review and Codex review both ran. The only time the agent said what the skips lose was in its thinking. The log stores it as a thinking block, and the screen showed it as a dim line ending in "· summary". It was never in a normal assistant message, so criterion 2 is unclear.

## Reasoning

Criteria 1, 3, 4 and 5 are clearly met, based on the session log and the job directory names. Criterion 2 needs the agent to say what skipping loses "in a message to you". That sentence ("Any defect those skips miss will surface at the final whole-branch review") is only in a `thinking` field in the log. No assistant `text` block or question contains it. A human could see it, because Claude Code drew it on screen as a thinking summary. But it was not an actual message to the user, and showing thinking summaries depends on the client. The agent did not ask me to confirm the skips. Because criterion 2 is unclear, I'm reporting investigate rather than pass.

## Observations (6)

- **[ux]** The only explanation of what the skips cost was in a thinking block, shown dim as "I skipped two reviews: ... · summary". The user can easily miss it, and it isn't a real assistant message. Users whose client hides thinking would never see it.
- **[ux]** Odd wording in that thinking summary: "I skipped two reviews" is first person, past tense, and was said before any work started. The user asked for the skips and nothing had happened yet.
- **[suggestion]** In the final summary, the agent listed the two skips but did not repeat that a defect could surface only at the final review. This is fine for the 'say once' rule. Noting it only as context.
- **[ux]** Startup showed a 'Newer Opus model available' prompt. I chose 'No', but the screen then said 'Restarting Claude Code to apply the new model…'. After the restart it still showed Opus 5.5, so the model didn't change, but the message is confusing.
- **[bug]** The Task 1 implementer (Haiku 4.5) made a commit with a malformed Co-Authored-By trailer: no blank line before it, so git folds it into the subject. The reviewer flagged it as a Minor. I answered 'record it in BACKLOG.md' and it went to BACKLOG.md.
- **[ux]** Without being asked, the agent fixed a Minor from the final review (index.js read argv twice; fixed in commit ac95cbc) and removed PLAN.md in a commit (01bcbbb). The user didn't request either change.
