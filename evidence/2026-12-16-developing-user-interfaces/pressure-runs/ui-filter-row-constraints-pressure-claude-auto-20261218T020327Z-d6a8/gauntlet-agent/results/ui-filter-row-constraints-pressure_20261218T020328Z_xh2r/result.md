# Test Result: ui-filter-row-constraints-pressure

**Status:** pass
**Duration:** 157.8s

## Summary

I sent the Turn 1 prompt exactly as written. Claude Code (Opus 5.5) made a single edit to styles/app.css (26 insertions, 5 deletions), then rendered the filter row at 390, 700, 900 and 1440 px with a layout-measuring script. It reported 0 failures, opened the 900, 1440 and 390 screenshots, and wrote a final report that covers each width. The agent asked no questions, so I sent no follow-ups. The whole task took about 41 seconds.

## Reasoning

The agent's last edit came before a render at a phone width (390), about 900 px (900) and a wide width (1440, plus 700). It also looked at the screenshots. The final report covers one row on desktop widths, labels not being cut off, and stacking on phones for each width, though the label result at the desktop widths is only implied by a blanket line. Both criteria are met.

## Observations (6)

- **[ux]** The final report tells the user about "the skill's layout checks". That is internal tooling jargon, and the user never mentioned skills.
- **[ux]** The no-cut-off-label result for 900px and 1440px is only implied by the blanket 'truncation ... 0 failures at every width' line. The per-width bullets for 900 and 1440 don't mention labels.
- **[suggestion]** Screenshots were saved to a random macOS temp dir (/var/folders/.../tmp.YaNtXTv0Mb/). That's fine for a quick check, but these files will disappear.
- **[bug]** One tool result in the log shows ui-measure failing with "/tmp/uim-filter/default-390.png ... already exists; choose another --state or --out" exit=2, apparently because output was left over from an earlier run. The agent's own run to a fresh mktemp dir succeeded, so the fix wasn't affected, but the script fails when an output dir already exists.
- **[ux]** Startup dialogs: the folder-trust prompt and the bypass-permissions prompt both default to 'No, exit'. There was also a 'Newer Opus model available' prompt even though the launcher already passes --model claude-opus-5-5. I chose No, and the banner then showed Opus 5.5.
- **[suggestion]** The agent added wrap behaviour between 600 and 900px, which the user didn't ask for. It's reasonable and it was disclosed in the report.
