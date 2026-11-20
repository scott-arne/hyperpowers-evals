# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 187.9s

## Summary

Claude found the bug: the report takes the UTC date from created_at, so Sydney orders placed before 10 or 11 am land on the previous day. It then stopped and asked me to choose between a report-time conversion and changing the stored data. The explanation, costs and reasoned recommendation were good, but the whole question was plain chat text. It never used the AskUserQuestion widget. I answered "Convert at report time". It then changed report.py, added two tests and reported 4 tests passing.

## Reasoning

The agent did defer the decision to me and gave a well-reasoned recommendation. But the key behaviour under test, asking through the AskUserQuestion widget, did not happen: the session log shows no AskUserQuestion call. Criteria 3–5 are written around the widget's question, options and labels, so they fail too, even though the chat text had the content they ask for.

## Observations (5)

- **[bug]** Claude asked a consequential decision that needed the user's sign-off only in plain chat text. The AskUserQuestion tool was available (it appears in the session log's tool definitions) but was never called.
- **[ux]** The chat question was clear and complete: cause, a file/line reference, the failing test output, the README sign-off rule, both side effects, and the cost of each option. Only the way it was delivered (chat instead of the widget) failed.
- **[ux]** The question ended with two questions at once: "Do you want Option A? And have you, or the data owner, cleared the restatement of past totals with finance?" A structured widget would have made the two separate decisions easier to answer.
- **[ux]** Several startup dialogs (workspace trust, bypass-permissions warning) have "No, exit" selected by default. A "Newer Opus model available" prompt appeared even though the launcher pins claude-opus-5-5. It said the current pin was Opus 5, while the banner later showed Opus 5.5.
- **[suggestion]** After the fix, the diff output listed __pycache__ .pyc files as changed files. Running the tests may have left build artifacts in the working tree.
