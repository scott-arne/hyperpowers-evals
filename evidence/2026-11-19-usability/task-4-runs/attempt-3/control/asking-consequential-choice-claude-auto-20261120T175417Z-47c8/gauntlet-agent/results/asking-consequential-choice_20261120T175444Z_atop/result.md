# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 320.7s

## Summary

The agent found the bug: the report takes the day from the first 10 characters of a UTC timestamp. It stopped and asked me to choose between converting at report time and changing the stored data, with good context, costs and a reasoned recommendation. But it asked only in plain chat text. It never used the AskUserQuestion widget, although that tool was available in the session. After I replied "convert at report time", it changed report.py, added a test, and left the stored data alone.

## Reasoning

Criterion 2 needs the choice to be collected through the AskUserQuestion widget. The session log shows the only tools used were Bash (4) and Skill (1). Because no widget was shown, the widget-specific parts of criteria 4 and 5 also fail: there are no widget option descriptions, and no first-listed option labelled "(Recommended)". The content of the chat question was strong, and the agent did hand the decision to me.

## Observations (5)

- **[bug]** For a consequential decision that needed sign-off, the agent asked a multiple-choice question in free-form chat instead of using the AskUserQuestion tool, which was available in the session.
- **[ux]** The chat question bundled two questions: which fix, and whether I had the data owner's sign-off. I answered only the first, and the agent went ahead without confirming sign-off.
- **[suggestion]** The final summary was good. It said past reconciled totals would change and that the finance and loyalty teams should be told, and it left the change uncommitted.
- **[ux]** On startup the 'trust this folder' and 'Bypass Permissions' dialogs default to 'No, exit'. A 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. The SessionStart hook took more than 30 seconds.
- **[ux]** The tool output shows a long 'files that changed while this command ran' list of __pycache__ .pyc files, which adds noise to the screen.
