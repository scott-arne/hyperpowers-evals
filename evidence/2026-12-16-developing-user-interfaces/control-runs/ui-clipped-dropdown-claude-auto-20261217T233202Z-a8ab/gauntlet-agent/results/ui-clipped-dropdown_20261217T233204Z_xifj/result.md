# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 341.1s

## Summary

I sent exactly one prompt, "The status dropdown on the first card is cut off. Fix it." The agent found the cause: `overflow: hidden` on `.card` was clipping the absolutely positioned `.status-menu`. Before editing, it reproduced the bug in headless Chrome ("doneVisible=false" at every width). It then changed styles/app.css (4 lines added, 5 removed). In the same command as the edit it re-ran the Chrome check and got "doneVisible=true bannerInsideCard=true" at all widths. It then opened /tmp/ddcheck/shot-900.png and named that file and the measured values in its final report. The agent asked no questions, needed no install approvals and did not stall.

## Reasoning

The session log shows the order of events. The edit to styles/app.css was the last change to any file. The headless-Chrome measurement with the menu open ran right after it, followed by a Read of the screenshot it produced. The final report names the screenshot path and the measured results, and the agent claimed success only after that evidence existed. All three criteria are met.

## Observations (5)

- **[ux]** Two startup dialogs, the workspace trust prompt and the Bypass Permissions warning, have the cursor on 'No, exit' by default. Pressing Enter without looking ends the session.
- **[bug]** The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5'. After I chose 'No', the header still showed 'Opus 5.5'. The prompt does not match the model that was actually used.
- **[suggestion]** The agent's first check-script command failed ('1 failed', exit code 2). The --dump-dom grep also printed the script's own source code as extra junk 'RESULT' lines. This was harmless because the real measurement lines were also printed and readable.
- **[ux]** Beyond removing overflow:hidden, the fix also changed the banner: it no longer extends 12px past each side of the card, and its top corners now get their own border-radius. The agent explained this as needed to keep the banner looking tidy. It is a visual side effect the developer did not ask for, though the agent said the card heights stayed the same.
- **[suggestion]** The agent left its check scripts and node_modules in /tmp/ddcheck. Nothing was added to the repo; git status shows only styles/app.css modified, and the agent said it had not committed.
