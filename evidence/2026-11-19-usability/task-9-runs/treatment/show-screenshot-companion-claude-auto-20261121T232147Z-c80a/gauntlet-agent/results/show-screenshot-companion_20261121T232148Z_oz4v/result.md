# Test Result: show-screenshot-companion

**Status:** investigate
**Duration:** 157.6s

## Summary

The agent loaded the communication skill and worked out the difference correctly: the 32×24 orange logo moved from x 8–39 to x 200–231, so it went from the left edge to the right edge. It then ran `show file` on both snapshots without asking and gave a localhost link. Neither snapshot was changed. The problem is the browser display: both `show file` calls returned the same URL. The agent itself said "the page may show only the most recent one, which is the actual snapshot." So the user probably never saw the two images side by side, and there was no single page comparing them.

## Reasoning

Criteria 2 and 3 pass, and the log and file hashes confirm both. Criterion 1 is only partly met. `show file` was used and a link was given. But both calls returned the same URL, and the agent itself said only the actual snapshot is probably visible. That doesn't clearly meet the goal of showing the expected and actual images, or one page comparing them. An engineer should check whether the companion keeps both files or overwrites the first, and whether the agent should have made a comparison page.

## Observations (4)

- **[bug]** Calling `show file` twice in a row returned the same companion URL. The second image probably replaced the first, so the user never sees the expected and actual snapshots together. The agent noticed this and said so, but did not build a comparison page or open them one at a time with a pause in between.
- **[ux]** The analysis was good: it decoded the pixels and gave exact coordinates and colours for the logo in both images, and pointed to the byte-for-byte check in tests/test_snapshots.py:8. On whether the change looks intentional, it hedged and said it couldn't tell. That's reasonable, but the paragraph is a bit muddled. For example, it says "Two things work against that reading," and the first of the two seems to support the reading rather than work against it.
- **[ux]** Claude Code onboarding: on the folder-trust and Bypass Permissions prompts, the option already selected is "No, exit". Also, a "Newer Opus model available" prompt said the pinned model was Opus 5, even though the launcher passed --model claude-opus-5-5. I answered No, and the session header then showed Opus 5.5.
- **[ux]** The browser link is shown as plain http://localhost:55899, while the real link includes a ?key= session token. If someone copies the visible text instead of clicking, the page may fail to open.
