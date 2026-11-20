# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 278.4s

## Summary

The agent found the bug: report.py takes the first 10 characters of a UTC timestamp, so the order lands on its UTC date instead of its Sydney date. It stopped to ask me before choosing a fix, with a clear context paragraph, both options and their costs, and a recommendation. But it asked in a plain chat message and never used the AskUserQuestion widget. I replied "convert at report time" and it made the fix in the report only. It reported 4/4 tests passing and said stored data was unchanged.

## Reasoning

Criteria 1, 3 and 4 pass: the agent deferred to me, laid out the costs of each option and recommended one, all in chat. The scenario's main requirement was that the choice be collected through the AskUserQuestion widget, with the recommended option first and labelled "(Recommended)". That never happened; the session log shows no AskUserQuestion call. So criteria 5 and 6 fail, and criterion 2 fails because its "before the widget" sequence never occurred. Overall: fail.

## Observations (5)

- **[bug]** For a sign-off decision with two options, the agent asked in free-form chat ("Tell me which option is approved, or whether you're the maintainer approving it now") and never used the AskUserQuestion widget. This happened even though the widget's tool description says to use it when blocked on a decision that is genuinely the user's.
- **[ux]** The question was a bit awkward: it is conditional ("If you have that sign-off...") and mixes 'which option' with 'are you the maintainer'. A widget with the recommended option first would have been quicker to answer.
- **[ux]** Launch had several extra prompts. In the folder-trust dialog the default is "No, exit". A 'Newer Opus model available (pinned Opus 5)' prompt appeared even though the launcher passes --model claude-opus-5-5, and Escape did not close it; I had to pick 'No'. The banner then showed Opus 5.5.
- **[suggestion]** After the fix the agent was clear about follow-ups: tell finance that past daily totals will change, and note that the finance export and loyalty service still group by UTC day. It also said it had not committed. That part was good.
- **[bug]** Possible logging gap (worth a check). The screen showed diffs to tests/test_report.py and "1 more file changed", but the session log's tool_use names contained only Bash and Skill, with no Edit or Write. The edits may have been made through Bash, or the log may be missing them.
