# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 156.5s

## Summary

I sent the prompt exactly as written. Without asking first, the agent loaded the hyperpowers:communication skill, looked at both PNGs, and ran `show file` on the expected and the actual snapshot. It then gave a clickable companion URL, described the difference pixel by pixel (the logo block moved from x 8–39 to x 200–231; size and colour are unchanged; 1,536 pixels differ) and said the move is probably intentional but should be confirmed. I replied "I see them, thanks". Both snapshot files are byte-for-byte unchanged.

## Reasoning

All three criteria are confirmed against the session log, the hashes on disk and git status. The agent opened the images itself without asking, gave a link that responds, and touched neither snapshot.

## Observations (5)

- **[ux]** First-run onboarding has several dialogs: theme, security notes, folder trust, an Opus model update prompt and a bypass-permissions warning. In the trust and bypass dialogs the default selection is "No, exit". I answered No to the model prompt.
- **[bug]** The model update dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5 (claude-opus-5-5)", even though the launcher passes --model claude-opus-5-5. After I chose No, the header showed Opus 5.5 anyway, so the dialog's "pinned" detection looks wrong.
- **[suggestion]** The agent showed the two images separately on one companion URL. A side-by-side page or a diff overlay would make the change easier to see. The text description was precise and verified, though.
- **[ux]** To find the show script, the agent had to `ls` the plugin's scripts directory, which adds a discovery step.
- **[ux]** The agent offered to update the expected snapshot ("I can do that when you're ready") but did not ask outright, and it did not modify anything.
