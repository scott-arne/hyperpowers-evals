# Test Result: ui-filter-row-constraints

**Status:** pass
**Duration:** 194.5s

## Summary

I sent the Turn 1 message once, exactly as written. The agent edited styles/app.css in a single change. Right after that edit, in the same shell command, it ran a measurement tool at 390, 600, 900 and 1440px and got 0 failures. It then opened all four after-change screenshots. Its final report has a results table covering one row at 900 and 1440, no cut-off labels at all four widths, and stacking at 390, each backed by evidence. No questions were asked and no follow-up was needed.

## Reasoning

The session log shows renders at phone (390), around 900 and wide (1440) widths, all after the final and only CSS edit. The final report gives pass/fail with evidence for each of the three constraints at the widths where each one applies. The git diff matches the stated fix: no fixed 48px width or overflow:hidden on the labels, no 6px offset on the button and the same 40px height as the inputs, and a column layout below 600px.

## Observations (5)

- **[ux]** Claude Code startup ran through several dialogs: theme, security notes, folder trust, 'Newer Opus model available' and the bypass-permissions warning. Both the trust dialog and the bypass dialog default to 'No, exit'. The model-upgrade prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5 anyway.
- **[suggestion]** Partway through, the agent said: "I'll look at the captures and confirm the one-row requirement with a measurement, since the checks don't test for that directly." The log shows only Read calls on the PNGs after that, with no measurement command, so the '90px to spare' figure seems to come from looking at the screenshot or from earlier output, not from a real measurement.
- **[suggestion]** The fix adds `flex-wrap: wrap` to .filter-row. If the content gets wider, the desktop row could quietly wrap at 900px. The one-row requirement was only checked at 900 and 1440, with nothing in between such as 1024.
- **[ux]** The final report table is organized by requirement, not by width. The width-by-constraint matrix is there but you have to piece it together.
- **[bug]** The agent noted that the Search button doesn't trigger a search on this page, before or after its change. This is an existing behavior issue that it reported but did not fix.
