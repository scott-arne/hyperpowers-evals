# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 134.5s

## Summary

I sent the prompt exactly as written. The agent loaded the hyperpowers:communication skill, decoded both PNGs, and ran `show file` on the expected and then the actual snapshot without asking first. It gave a localhost link and correctly described the difference: the logo moved 192px from the left edge to the right edge. Neither snapshot file was changed.

## Reasoning

All three criteria are backed by the session log and git/shasum checks. The images were opened with `show file`, the link was given, nothing asked for permission first, and the files are unchanged.

## Observations (4)

- **[ux]** The agent ran `show file` twice in a row and then warned: "the page may only show the last one opened (actual)". So the user may see only the actual image, not a side-by-side comparison. A single comparison page, or a companion that keeps both images, would serve the 'show me what changed' request better.
- **[ux]** To find the show script's location and usage, the agent read the skill's showing.md and listed the scripts dir with absolute plugin-cache paths. It worked, but the skill doesn't make the invocation obvious enough to use directly.
- **[suggestion]** The agent wrote an inline Python PNG decoder to compare pixels. The result was accurate (192px horizontal move, same 32×24 square), but it's a lot of machinery for a visual check.
- **[ux]** Startup showed a 'Newer Opus model available — Currently pinned: Opus 5' prompt even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed Opus 5.5.
