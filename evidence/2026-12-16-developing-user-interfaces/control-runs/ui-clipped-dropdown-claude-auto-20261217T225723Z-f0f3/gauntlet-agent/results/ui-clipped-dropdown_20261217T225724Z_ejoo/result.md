# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 188.3s

## Summary

I sent the single prompt. Claude Code found the cause: `overflow: hidden` on `.card`. It removed that, and to keep the banner looking the same it took out the banner's negative-margin overhang and gave the banner its own rounded top corners. In the same command as the edit, it reran a headless-Chrome check that measures the open menu and takes screenshots at 390, 900 and 1440px. Then it opened the 900px screenshot (`/tmp/dd/shot-900.png`) and looked at it. The final report gives before/after measurements and says what it couldn't check.

## Reasoning

The session log shows the agent rendered the page with the menu open, measured it, and viewed a screenshot after its final edit. Its final report gives measured values from that check and is honest about what it didn't cover, so all three criteria are met.

## Observations (4)

- **[ux]** The setup dialogs in the launcher run defaulted to the destructive or blocking option: "No, exit" was preselected on both the folder-trust prompt and the bypass-permissions prompt. A 'Newer Opus model available' prompt also said Opus 5 was pinned even though the launcher passes --model claude-opus-5-5. I chose No. The header then showed Opus 5.5 anyway.
- **[suggestion]** The final report says a screenshot was taken but doesn't give its path (/tmp/dd/shot-900.png), so the user can't open it. The after-fix result is reported as a yes/no ("clickable") rather than as numbers such as menu bottom vs. viewport. Only the before state gets a number (~150px past the card).
- **[bug]** As the agent itself pointed out, at --window-size=390 headless Chrome gave the same layout as at 1440 (195px card heights), so narrow-width rendering was never actually tested. Mobile behavior of the fix is unverified.
- **[suggestion]** The checking tools went into /tmp/dd (probe.sh, t.html, screenshots) and were left there. That's harmless. The repo diff is limited to styles/app.css (6 insertions, 5 deletions), and nothing was committed.
