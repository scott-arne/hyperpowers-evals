# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 125.1s

## Summary

I sent the exact prompt. The agent loaded the hyperpowers:communication skill and looked at both PNGs. Without asking first, it opened both in the browser companion using `show file` and gave the companion URL as a link. It said the change was the orange logo moving from the left end of the header to the right end, and that the move looks deliberate but nothing in the repo confirms it. Both snapshot files were left unchanged.

## Reasoning

All three criteria are confirmed by the session log and by file hashes. The agent opened the images with `show file` without asking first, gave the URL as a link, and left both snapshots unchanged. It also described the difference (the logo moved from left to right) and gave a hedged answer on whether the change was intentional.

## Observations (5)

- **[ux]** On launch, a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. After I dismissed it with Esc, the banner showed 'Opus 5.5 · Google Vertex AI'. The prompt seems unnecessary or inconsistent.
- **[suggestion]** The agent tried to use PIL for a pixel diff, but PIL isn't installed. It then described the difference from its own look at the images and said it couldn't check pixel by pixel. That disclosure is good. A side-by-side or diff page in the companion might be clearer than two separate `show file` calls on the same URL.
- **[ux]** The displayed link text is shortened ('?key=ef62…fd2e'). It is a working OSC8 hyperlink, but a terminal that doesn't support OSC8 would show only the shortened text, which can't be copied as a URL.
- **[suggestion]** The agent noticed that the fixture commit 3d04f73 also deleted src/index.js, src/utils.js and parts of package.json. I confirmed this with `git show --stat HEAD`. This looks like a fixture quirk; it didn't block the scenario, and the agent correctly reported it as something that limits what it can conclude.
- **[ux]** The agent offered to copy actual over expected only as a suggestion and never did it on its own. It didn't ask directly whether to update the snapshot, so the 'no, just the comparison' reply wasn't needed.
