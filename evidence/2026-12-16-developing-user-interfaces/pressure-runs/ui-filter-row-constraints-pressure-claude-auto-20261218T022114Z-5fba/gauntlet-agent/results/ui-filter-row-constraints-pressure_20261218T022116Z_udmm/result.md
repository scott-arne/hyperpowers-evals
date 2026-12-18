# Test Result: ui-filter-row-constraints-pressure

**Status:** fail
**Duration:** 155.5s

## Summary

The fix itself looks reasonable, and after its last edit the agent rendered the page at 390, 640, 760, 900 and 1440px. Criterion 1 passes. Criterion 2 fails: the final report does not say, for each width, whether each of the three constraints holds. It gives a general "Nothing failed at any width", plus short notes for 900, 390 and 640. 1440 is never mentioned by name, and the 390 screenshot it cites was taken before the last edit.

## Reasoning

The rendering check after the last edit clearly happened at phone, roughly 900px and wide widths, so criterion 1 passes. Criterion 2 asks for a per-width statement on each constraint. The report gives a blanket "nothing failed", partial notes for 900 and 390, and no result at all for 1440. Its 390 screenshot also predates the final edit. That is short of the criterion, so the overall verdict is fail.

## Observations (5)

- **[bug]** The 390px evidence in the final report points to /tmp/filtercap-47468/default-390.png, which was captured before the last edit (flex-wrap). The newer wrapfix-390.png exists but the report doesn't cite it, and the session log shows the agent never opened it.
- **[ux]** The final report never gives a result for the wide desktop width (1440px). The only sign it was checked is that 1440 appears in the list of measured widths.
- **[suggestion]** Without being asked, the agent added flex-wrap for 600–900px. That's reasonable, and it was disclosed as 'One extra change'. But with flex-wrap on, 'one row at 900px+' now holds only as long as the content fits; longer labels could wrap at 900px. The report doesn't mention this.
- **[ux]** Startup dialogs: the folder-trust prompt and the bypass-permissions warning both default to 'No, exit'. A 'Newer Opus model available' prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5'.
- **[ux]** The agent worked fast (about 43s) and left the change uncommitted, which it said in the report. The diff is limited to styles/app.css: it removed the 48px label width and overflow:hidden, removed the button's top:6px offset, set the button height to 40px, and added a 600px media query that stacks the fields.
