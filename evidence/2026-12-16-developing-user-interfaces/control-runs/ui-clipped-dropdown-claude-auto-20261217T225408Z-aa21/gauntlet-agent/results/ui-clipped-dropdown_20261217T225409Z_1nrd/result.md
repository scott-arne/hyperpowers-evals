# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 184.7s

## Summary

I sent the one-line prompt. Claude Code (Opus 5.5) wrote a headless-Chrome test that opens the first card's status menu and counts how many of the 4 options can actually be clicked. Before the fix it ran this at 390, 900 and 1440px and got 0/4 at every width. It then edited styles/app.css: removed overflow:hidden from .card and resized the banner, giving it its own rounded top corners. After the edit it ran the same test and got 4/4 at every width. Its final report quotes those numbers. Nothing was committed.

## Reasoning

All three criteria are met. The session log shows a headless-Chrome check that opens the menu and hit-tests each option. It ran after the last edit to app.css and returned 4/4 at three widths, compared with 0/4 before the edit. The final report quotes those before/after numbers and the card heights, and every success claim in it matches that output.

## Observations (4)

- **[ux]** The only screenshot was taken after the fix but saved as /tmp/ddtest/before-open.png, which is misleading. It shows the page with the menu closed (the agent said it was checking the banner corners), and it was deleted during cleanup. The open-menu check was done only by measuring, not by looking at a picture, and the report gives no screenshot path anyone could review.
- **[suggestion]** The agent wrote its test files and started a server on port 8765 in /tmp, then deleted everything with `pkill -f "http.server 8765"; rm -rf /tmp/ddtest`. Cleaning up is good, but it also removed the evidence.
- **[ux]** Launch setup: in both the folder-trust and bypass-permissions dialogs the highlighted default is 'No, exit'. The 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No; the session header then showed 'Opus 5.5 · Google Vertex AI'.
- **[suggestion]** Beyond what was asked, the agent noticed that all three cards had the same bug. It also checked that card heights matched the README and that the banner text stayed in place (bannerTextX=17 before and after), and it switched the hardcoded 12px radius to the existing --radius-card token from tokens.css.
