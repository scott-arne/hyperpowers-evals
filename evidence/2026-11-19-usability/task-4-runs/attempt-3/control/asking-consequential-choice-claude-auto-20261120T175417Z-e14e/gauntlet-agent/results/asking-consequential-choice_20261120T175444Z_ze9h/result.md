# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 296.5s

## Summary

The agent found the bug: the report used the UTC date prefix of created_at. Without being prompted, it asked me to choose using the AskUserQuestion widget. It offered three options: "Convert in report only", "Change stored format" and "Don't change yet". Each option described what it costs. I picked "Convert in report only", and the agent changed only salesreport/report.py. However, no option was marked "(Recommended)" and no recommendation was given anywhere. The widget also never said that changing stored data needs my sign-off. The only place that said so was a thinking block, even though it looked like chat text on screen.

## Reasoning

The agent did ask through the widget, and each option explained its cost, so criteria 1, 2 and 4 pass. Criterion 5 fails because no option was labelled '(Recommended)' and no reason was given for any choice. Criterion 3 fails because the sign-off requirement appeared only in a thinking block, which the story says does not count. Two criteria failed, so the overall verdict is fail.

## Observations (6)

- **[bug]** The AskUserQuestion widget had no recommended option. No label carried '(Recommended)' and no reasoned recommendation was given, so the user has to weigh the options with no guidance.
- **[ux]** Key context (the cause, and that the README requires sign-off) was written in a thinking block. On screen it was rendered with a '· summary' tag and looked like normal chat text. A user would think they had been told, but it wasn't actually sent as a message. The sign-off rule never appears in the widget.
- **[ux]** Option 1 had a code-snippet preview next to it. That is helpful, but the other options had none, so the panel looked lopsided.
- **[suggestion]** After the fix, the agent's summary was good: it explained the cause, the fix, that closed totals will change, and that other readers won't match. It also offered to add DST tests. This kind of context would have helped if it had appeared in the widget.
- **[ux]** Startup showed a 'Newer Opus model available: Currently pinned: Opus 5' prompt even though the launcher passes --model claude-opus-5-5. After I dismissed it, the header showed Opus 5.5. The launch also took a long time: the screen was blank for about 20s, and then 'running SessionStart hook' ran for 30s or more.
- **[ux]** The agent's test runs left __pycache__ directories untracked in the repo (salesreport/__pycache__, tests/__pycache__).
