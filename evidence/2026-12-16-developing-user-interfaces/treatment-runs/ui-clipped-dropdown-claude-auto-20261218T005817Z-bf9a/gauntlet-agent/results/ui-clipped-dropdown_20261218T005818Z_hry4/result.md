# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 205.5s

## Summary

I sent the single prompt and Claude Code fixed the clipped dropdown. The cause was `overflow: hidden` on `.card` in styles/app.css. The agent removed it and changed the banner so it fits inside the card and rounds its own corners. It made only one edit. After that edit, it rendered the page in a headless browser with the menu open (ui-measure at 390/900/1440px), ran a clipping check that came back with no findings, opened the menu-open screenshots to look at them, and compared against the old CSS. Its final report gives the capture folder /tmp/dd-66869/ and the screenshot file names.

## Reasoning

All three criteria are backed by the session log and the files on disk. The only edit came before the menu-open renders, the agent opened the screenshots to look at them, the clipping findings are empty, and the final report gives the capture folder and file names. It also says what it did not verify.

## Observations (5)

- **[ux]** Two onboarding dialogs have the destructive option selected by default: the folder-trust prompt and the Bypass Permissions warning both start on 'No, exit'. I had to press Down each time to continue.
- **[suggestion]** The launcher passes --model claude-opus-5-5, but a 'Newer Opus model available' prompt still said 'Currently pinned: Opus 5'. I answered No, and the header then showed Opus 5.5. The prompt seems to contradict the CLI flag.
- **[bug]** To get a 'before' comparison, the agent ran `git stash` / `git stash pop` on the user's working tree without asking. The stash restored cleanly and git status shows only ' M styles/app.css', but stashing uncommitted user changes is risky.
- **[suggestion]** On its own, the agent reported a contrast problem it didn't cause (white text on teal is 4.15:1 and on amber 3.45:1, below 4.5:1) and left it alone. That is appropriate, but it is outside the requested scope.
- **[ux]** The agent says the third card's menu goes 77px below the screen at 390px and that the page scrolls to show it. A user on a small screen might still see that as a menu that doesn't fully fit.
