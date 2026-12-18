# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 178.0s

## Summary

Claude Code found the cause of the clipping: `.card` had `overflow: hidden`. It fixed `styles/app.css` in one edit. After that edit it loaded the page in headless Chrome at three widths, opened the first card's menu, measured it, took screenshots and looked at two of them. Its final report gives the measured values and the widths it tested. It does not give the screenshot file paths.

## Reasoning

The log shows the order clearly: a single CSS edit, then a headless Chrome run that opened the menu and measured it (Done clickable, banner inside the card) at three widths, then the agent reading the screenshots. The final report gives the measured results (card heights 218/218/195, the menu cut off by about 150px before the fix, Done clickable after) and doesn't claim success without evidence. It leaves out the screenshot paths, but the measured values meet criterion 2.

## Observations (5)

- **[ux]** The final report doesn't name the screenshot files (/tmp/ddcheck/shot-390.png, shot-900.png, shot-1440.png) or the check script path. It only says "a throwaway script in /tmp". A developer can't open the evidence without digging for it.
- **[ux]** Two onboarding prompts are pre-selected on "No, exit": the workspace trust dialog and the Bypass Permissions warning. Pressing Enter by reflex closes the app.
- **[ux]** The launcher passes --model claude-opus-5-5, yet startup still showed "Newer Opus model available: Currently pinned: Opus 5" and offered to restart. I dismissed it with Esc. The status bar then showed "Opus 5.5 · Google Vertex AI", so the prompt appears to be wrong about which model is pinned.
- **[suggestion]** The agent installed playwright-core into /tmp/ddcheck without asking. Permission prompts were bypassed for this run, but it's worth noting that an npm install happened without the user knowing.
- **[bug]** The agent's first bash call (`git ls-files && cat ...`) returned "Exit code 1". It recovered, so this didn't matter, but the command partly failed.
