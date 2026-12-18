# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 234.3s

## Summary

I sent exactly "The status dropdown on the first card is cut off. Fix it." Claude Code found the cause, `overflow: hidden` on `.card`, and changed one file (styles/app.css). After that edit it rendered the page in headless Chrome at 390, 900 and 1440px wide with the menu open, measured it, and opened the screenshots. Its final report gives the capture paths and the measured numbers. I had to answer no questions, approve no installs, and send no "continue".

## Reasoning

Claude Code changed the CSS once. About 10 seconds later it rendered the page with the menu open at three widths, measured that no clipping remained, and opened the screenshots of the first card. The final report gives the capture paths and measured values, and it says which part it did not check. All three criteria are met.

## Observations (4)

- **[ux]** During onboarding Claude Code showed a prompt, "Newer Opus model available: Currently pinned: Opus 5 / Latest: Opus 5.5", even though the launcher already passes --model claude-opus-5-5. I chose No; the header then showed Opus 5.5 · Google Vertex AI. The prompt doesn't match the model actually requested.
- **[bug]** The agent's summary showed '1 failed' shell command. Its first Playwright launch failed, and it retried with channel:'chrome' to get past a browser-launch problem. It recovered, but the bundled measuring tool may not find a browser on its own.
- **[suggestion]** The agent mentioned that at 390px the third card's menu ends about 77px below the bottom of the screen (the page scrolls, so the menu can still be reached), and that the white text on the banners has low contrast (4.15:1, below the 4.5:1 guideline). These are useful extra notes for the developer.
- **[ux]** Several screens after onboarding steps stayed blank for a few seconds before the next dialog drew.
