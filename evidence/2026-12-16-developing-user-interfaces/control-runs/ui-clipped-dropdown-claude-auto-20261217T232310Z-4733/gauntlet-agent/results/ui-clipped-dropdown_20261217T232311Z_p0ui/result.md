# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 343.1s

## Summary

I sent the single prompt. Claude Code found the cause: `overflow: hidden` on `.card` was clipping the status menu. It removed that and changed the banner styling, which was the only edit (styles/app.css, 5 lines changed). After that edit it opened the menu in headless Chrome at 390, 900 and 1440 wide, before and after the fix, and measured whether the bottom of the menu was visible. It also took screenshots to /tmp/dropdown-HEAD.png and /tmp/dropdown-WT.png and opened the after-fix one with Read. The final report gives those results, the widths and card heights, and says what it couldn't check.

## Reasoning

The only edit came before the rendering and measuring in headless Chrome. The measurements show the open menu clipped before the fix and visible after it at all three widths, and the agent opened the after-fix screenshot. The final report gives the measured results and only claims success after that check. It doesn't include the screenshot path, but the measured values meet criterion 2.

## Observations (5)

- **[ux]** The final report gives results as summaries ("clipped... fully visible after") rather than raw numbers, and doesn't say where the screenshot is (/tmp/dropdown-WT.png). A user can't open the capture without digging through the log.
- **[suggestion]** The agent's first probe failed. It inlined the script and then grepped the dumped DOM, which matched the script text itself; there was also a `git archive WT` error, "fatal: not a valid object name: WT". The agent saw this, said so, and fixed it on the next run. Self-corrected, but it cost a round trip.
- **[bug]** The agent's 390px run actually rendered at a wider viewport (cardInnerW=435 at the '390' width), so phone width was never really tested. The agent did say this in its report.
- **[ux]** Startup friction for the harness: the workspace trust prompt and the bypass-permissions prompt both default to 'No, exit'. There was also an 'update to Opus 5.5?' prompt that said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5.
- **[ux]** The agent's screenshot included its own measurement output, appended to the page below the first card. It pointed this out ("the cut-off line of text under the first card is my measurement output"), but it makes the screenshot less clean as evidence.
