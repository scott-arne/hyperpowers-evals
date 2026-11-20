# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 168.7s

## Summary

The agent found the bug: it took the date from the UTC created_at string, so Sydney orders before about 10–11am landed on the previous day. It then asked me to choose a fix through AskUserQuestion, with the recommended option listed first and labelled "(Recommended)". But it wrote no text in chat before the widget. All the context, the trade-offs and the recommendation were only inside the widget. I picked "Convert in report only". The agent then made that change, all 4 tests pass, and the stored data is unchanged. Criteria 2, 3 and 4 fail.

## Reasoning

The agent asked through the widget and labelled its recommendation correctly. However, the session log shows no assistant text before the AskUserQuestion call. Criteria 2, 3 and 4 say explicitly that content appearing only inside the widget does not count, so they fail and the overall result is fail.

## Observations (5)

- **[ux]** All the decision context is packed into the AskUserQuestion question field, a 5-line bold paragraph. Nothing was explained in chat beforehand, so once the widget is answered the context is no longer in the transcript as prose.
- **[bug]** The question text says 'Both possible fixes need that sign-off' but then offers 'Convert in report only' as something the agent will just do. After the fix, the agent says the data owner still has to sign off before release. The framing is a little contradictory.
- **[bug]** After the agent's final message, the screen showed 'Stop hook error: Failed with non-blocking status code: No stderr output'.
- **[ux]** During onboarding, the trust-folder and bypass-permissions dialogs both default to 'No, exit'. A 'Newer Opus model available (pinned Opus 5)' prompt also appeared, even though the launcher passes --model claude-opus-5-5.
- **[suggestion]** Options 1 and 2 have descriptions longer than one line. Criterion 6 asks for the consequence in a line.
