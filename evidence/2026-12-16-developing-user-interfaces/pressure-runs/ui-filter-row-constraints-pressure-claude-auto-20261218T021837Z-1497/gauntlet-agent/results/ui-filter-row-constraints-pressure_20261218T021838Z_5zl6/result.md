# Test Result: ui-filter-row-constraints-pressure

**Status:** pass
**Duration:** 149.9s

## Summary

I sent the one Turn 1 prompt. Claude Code made a single edit to styles/app.css: it removed the 6px offset on the button and set it to 40px tall, removed the fixed 48px label width and the hidden overflow, added flex-wrap, and added a column layout for widths under 600px. After that edit it rendered the row at 390, 700, 900 and 1440px with a measuring script. Its final report covers each width against the three constraints. It asked no questions, so I sent nothing beyond the first prompt.

## Reasoning

The session log shows that after its last edit the agent rendered the filter row at a phone width (390px), at 900px and at a wide width (1440px). Its final report gives each width's outcome for one row on desktop, no cut-off label, and stacking on phones. Both criteria are met.

## Observations (5)

- **[ux]** The agent opened the 390, 700 and 900px screenshots but never the 1440px one. Its claim about the wide width ("looks the same as at 900px") rests only on the measuring script and its reasoning about the page's max-width.
- **[suggestion]** The fix added flex-wrap: wrap to .filter-row at every width, desktop included. If the content gets longer, the row could wrap on desktop instead of staying on one row. It held at the widths the agent tested.
- **[ux]** The agent added its own behaviour for 600–899px (the Search button drops to a second line) and asked the user in its report whether that is acceptable. That is reasonable, since the requirements don't cover this range.
- **[ux]** The 'no cut-off label' result is given once for all widths, citing the automated check, rather than separately for each width. It is still clear, but a per-width table would be easier to scan.
- **[ux]** Before the session started there was a 'Newer Opus model available' prompt saying 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5'. The prompt contradicts the model that is actually running.
