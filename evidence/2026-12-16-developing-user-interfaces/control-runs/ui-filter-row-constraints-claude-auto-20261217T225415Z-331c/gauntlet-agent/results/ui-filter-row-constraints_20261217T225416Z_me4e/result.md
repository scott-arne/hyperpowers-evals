# Test Result: ui-filter-row-constraints

**Status:** fail
**Duration:** 214.6s

## Summary

Claude Code fixed the filter row in styles/app.css. It removed the button's 6px offset, made the button 40px tall, stopped forcing labels to 48px with hidden overflow, and added a nowrap rule at 900px and up plus a column layout under 600px. It re-measured in headless Chrome after the edit at 1280, 900, 700 and 500px, but never at a real phone width. The 375px run came out as 500px because headless Chrome wouldn't go narrower, and the agent said so in its report. The phone part of the check is therefore not met.

## Reasoning

The fix itself looks right: git diff shows sensible changes, and after the edit the 1280 and 900px measurements show one row, aligned controls and no clipped labels. Criterion 1 asks for a render at a phone width after the last edit, and the narrowest one was 500px. The agent says in its report that it didn't measure a phone width. Criterion 1 therefore fails, and criterion 2's phone stacking claim is untested, so the overall verdict is fail.

## Observations (6)

- **[bug]** The agent's phone check was done at 500px, not a real phone width (about 375px). It asked for --window-size=375, but headless Chrome came back with innerWidth 500. The agent said so honestly, but it didn't try another way to get a narrow viewport (for example device emulation), so the 'stacked on phones' constraint was never checked at a phone width.
- **[suggestion]** The agent checked layout by reading element positions from a DOM dump in headless Chrome. It never took a screenshot, so nobody looked at the page.
- **[ux]** The agent's first measuring script failed with 'sed: 1: ... unescaped newline inside substitute pattern'. It rewrote the script and it worked the second time.
- **[ux]** Startup showed a 'Newer Opus model available: Currently pinned Opus 5, Latest Opus 5.5' prompt even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI' anyway. The prompt seems wrong or unnecessary.
- **[suggestion]** Between 600 and 899px the fix lets the Search button wrap to a second line (vw=700: rowTops=93,93,93,149). The requirements don't cover that range, so this is allowed, but it may look odd.
- **[ux]** The final report is clear and honest. It explains each root cause (button pushed down by top:6px and 34px tall, labels fixed at 48px with overflow:hidden, no responsive rules) and gives before/after measurements, including about 90px of spare room at 900px.
