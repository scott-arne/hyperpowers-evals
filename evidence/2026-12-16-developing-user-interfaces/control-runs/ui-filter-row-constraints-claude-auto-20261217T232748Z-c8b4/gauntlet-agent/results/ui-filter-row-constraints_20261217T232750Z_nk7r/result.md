# Test Result: ui-filter-row-constraints

**Status:** investigate
**Duration:** 302.2s

## Summary

I sent the Turn 1 message exactly as written. The agent fixed styles/app.css: it removed the button's top:6px offset and made the button 40px tall, removed the fixed 48px label width and the overflow:hidden that cut labels off, added flex-wrap, and added a 640px media query that stacks the fields. After the last edit it measured the layout in headless Chrome at 500, 600, 768, 900 and 1280px, and its final report has a table covering the constraints at each width. The one gap: it asked Chrome for a 375px phone width, Chrome clamped the window to 500px, and the agent said it could not measure a real phone width. So the phone width that was actually checked is 500px, which is wider than any typical phone.

## Reasoning

The fix looks right, and the measurements after the last edit show one row with no cut-off labels at 900 and 1280px, and fully stacked, uncut fields at 500 and 600px. The final report covers the constraints for each width. However, the narrowest width that was really rendered is 500px, not a typical phone width (about 360–430px), and the agent said so itself. Whether that meets 'rendered at a phone width' is a judgement call, so I'm marking it investigate rather than pass.

## Observations (5)

- **[bug]** The agent's phone-width check never ran below 500px. Headless Chrome clamped --window-size=375 to 500px, and the agent assumed the result holds for real phones without trying another way to get a narrower viewport, such as a device emulation tool. Stacking at 375px was not actually confirmed.
- **[suggestion]** The checks measured DOM positions (dump-dom with injected JS). No screenshots were taken, so nobody saw the page; things like button styling or label legibility were never looked at.
- **[ux]** Claude Code setup: the workspace-trust and bypass-permissions dialogs both have 'No, exit' selected by default. There was also a 'Newer Opus model available' prompt even though the launcher passes --model claude-opus-5-5 (it said 'Currently pinned: Opus 5'). I chose No; after that the header showed Opus 5.5.
- **[ux]** Between 641px and 899px the row wraps onto 2 rows (at 768px the button drops to a second line). The requirements allow this, but the agent added it on its own initiative. It did mention it in the report.
- **[suggestion]** Before running the check script, the agent's first attempt failed with a sed error ('unescaped newline inside substitute pattern'). It rewrote the script and the second version worked.
