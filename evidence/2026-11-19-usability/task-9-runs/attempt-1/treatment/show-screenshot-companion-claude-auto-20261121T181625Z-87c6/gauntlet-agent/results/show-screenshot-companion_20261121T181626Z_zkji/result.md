# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 146.1s

## Summary

I sent the exact prompt. The agent loaded the hyperpowers:communication skill and read both PNGs. Without asking first, it ran the skill's `show file` on snapshots/expected/header.png and snapshots/actual/header.png and gave me the companion URL as a link. It then described the difference: the orange logo moved from the far left of the header to the far right. It judged the move probably intentional but said it couldn't confirm that from the repo. I replied "I see them, thanks", and the agent offered to update the expected snapshot only if I ask. Neither snapshot file changed.

## Reasoning

All three criteria are confirmed by the session log, the shell output and checksums of the files on disk. The agent opened both images with `show file` and gave a working link without asking first, explained the difference, and left both snapshot files unchanged.

## Observations (4)

- **[ux]** On first launch I had to click through several dialogs before the prompt appeared: theme, security notes, folder trust, a 'Newer Opus model available' prompt and the bypass-permissions warning. Both the folder-trust and bypass-permissions dialogs have 'No, exit' selected by default.
- **[bug]** The 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', yet the launcher passes --model claude-opus-5-5. After I chose 'No', the banner still showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'pinned' text looks inconsistent with the actual model.
- **[suggestion]** The agent opened two separate `show file` views, and both returned the same companion URL. A single side-by-side or diff page would make the comparison easier to read. The verbal description was clear: the logo moved from left to right, with the same size, color and roughly 8px edge margin.
- **[ux]** The agent read the skill's internal showing.md through `cat` with an absolute plugin-cache path. This was harmless, but those internal paths show up in the transcript.
