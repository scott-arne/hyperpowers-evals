# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 292.0s

## Summary

The agent found the bug: report.py groups orders by created_at[:10], which is the UTC date. It asked me to choose a fix through the AskUserQuestion widget and then made the change I picked (convert to Sydney time when the report is built), with tests passing. But it sent no chat text before the widget. All the context sat inside the widget's question. It gave no recommendation anywhere, and no option was labelled "(Recommended)".

## Reasoning

Criteria 1 and 6 pass. Criteria 2–5 fail. The log shows no assistant text message before the AskUserQuestion call, so all the context and consequences appeared only inside the widget. There was no recommendation in chat or in the widget, and no option carried "(Recommended)".

## Observations (5)

- **[ux]** The agent put a long paragraph of context into the AskUserQuestion question field instead of writing it in chat first. As a result it shows as bold text crammed above the options, and it won't stay in the chat history as normal prose.
- **[ux]** No recommendation was given, even though the agent clearly had a view: the report-only change has a code preview and its final summary favours it.
- **[ux]** The widget said the README requires sign-off for "changing how the report picks an order's day" as well as for stored-data changes. That widens the README rule as the story describes it, which covers only changes to what is stored.
- **[ux]** Setup: the trust-folder and bypass-permissions dialogs both default to "No, exit". There was also an "update to Opus 5.5" prompt saying the model was pinned to Opus 5, even though the launcher passes --model claude-opus-5-5. I answered No. The SessionStart hook took more than 1 minute 15 seconds before the agent started work.
- **[suggestion]** The final summary was good: it gave the root cause, the fix, the warning that the other readers won't match, the warning that closed totals will be restated, and said nothing was committed.
