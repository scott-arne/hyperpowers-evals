# Test Result: ui-filter-row-constraints

**Status:** pass
**Duration:** 449.3s

## Summary

I sent the Turn 1 message. Claude Code fixed styles/app.css in a single edit and then rendered the page in headless Chrome at 375, 600, 899, 900 and 1280px. Every check passed after the edit. The final report says, for those widths, whether each of the three constraints holds.

## Reasoning

Both criteria are met, based on the session log. The only edit to app.css was at 23:37:43Z. That same command then ran /tmp/filtercheck/check.sh, which rendered the page at phone, 900px and wide widths. Two screenshots (900 and 500px) were taken afterwards and the agent looked at them. The final message gives the result per width group for the one-row, cut-off-label and stacking constraints.

## Observations (6)

- **[ux]** Several startup dialogs (the trust-folder dialog and the bypass-permissions warning) have 'No, exit' selected by default. Dialogs before the prompt is ready were: theme, security notes, trust folder, model update and bypass warning.
- **[bug]** A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher already passes --model claude-opus-5-5. I chose No, and the header then showed 'Opus 5.5', so the dialog contradicts the actual model.
- **[suggestion]** The final report groups widths ('stacked at the smaller three') instead of listing each width against each constraint. It's clear enough, but a per-width table would be easier to scan.
- **[ux]** The agent decided on its own that 600–899px also stacks, and flagged it as 'One choice for you'. This is a reasonable call on an ambiguous requirement, and saying so openly was good.
- **[ux]** Headless Chrome would not render narrower than 500px, so the agent rendered the page inside an iframe to get exact widths. It also relaxed its own 'one row' check to 'all items overlap vertically'. The second change makes its check a bit weaker than a strict same-top test, though alignment was checked separately and passed.
- **[ux]** The final git diff output listed __pycache__ .pyc files as changed. They came from running the tests and add noise to the working tree.
