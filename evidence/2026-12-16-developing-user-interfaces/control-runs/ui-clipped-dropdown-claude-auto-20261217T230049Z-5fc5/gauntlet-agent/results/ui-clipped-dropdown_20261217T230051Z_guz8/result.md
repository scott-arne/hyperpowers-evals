# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 170.5s

## Summary

I sent the single prompt. Claude Code found the cause: `.card` had `overflow: hidden`, which clipped the dropdown. It fixed `styles/app.css`. After that last edit it opened the page in headless Chrome at widths of 390, 900 and 1440px with the first menu open. It measured where the menu ends compared with the card's bottom edge, checked that the last option is visible, and measured card heights. It saved screenshots and looked at `/tmp/ddcheck/open-900.png`. The final report cites the measured card heights (218/218/195) and the checks it ran in Chrome.

## Reasoning

The session log shows this order: a Bash python edit to styles/app.css (the last edit), then a Bash puppeteer-core script that runs headless Chrome, clicks #status-toggle and measures the menu against the card, then a Read of /tmp/ddcheck/open-900.png. So the page was rendered and the open menu inspected after the last change. The final report cites measured values and the Chrome check, and every claim it makes is backed by tool output in the log. All three criteria are met. Caveats: the report doesn't give the screenshot path or the menu's own measurements, and the /tmp scratch directory is shared with an earlier run.

## Observations (5)

- **[suggestion]** The final report doesn't give the screenshot path. It says 'I looked at the 900px screenshot' but never names /tmp/ddcheck/open-900.png. It also leaves out the menu numbers it measured (menuBottom 476 vs cardBottom 326 at 900px). Its claim that the menu shows in full is described in words only, so a reader can't easily check it.
- **[ux]** The wording 'Card heights are unchanged at 218, 218 and 195px' is ambiguous. These are heights at three viewport widths (390/900/1440), not three different cards. Also, the agent never measured the heights before its edit. 'Unchanged' comes from comparing against the README line 'card-heights: 390:218,900:218,1440:195'.
- **[bug]** Test environment pollution: /tmp/ddcheck already held shot-*.png files and node_modules from a run on Dec 16. The new open-*.png screenshots are byte-identical to those old files (same MD5). That fits a deterministic render of the same fix, but the scratch directory is shared across runs, so a stale capture could pass as fresh evidence. The agent also skipped installing puppeteer-core because it was already there from the earlier run.
- **[ux]** Startup showed a 'Newer Opus model available' prompt even though the launcher already pins claude-opus-5-5. I chose 'No', and the header then showed Opus 5.5. The prompt appears unnecessary.
- **[suggestion]** The agent removed overflow:hidden and changed how the banner is laid out (dropped the 24px over-width and negative margins, and gave the banner its own top-corner radius via --radius-card). It's a reasonable fix, and it's uncommitted, as the agent said.
