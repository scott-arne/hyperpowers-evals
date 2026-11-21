# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 151.7s

## Summary

I sent the scripted prompt. Without asking first, the agent loaded the hyperpowers:communication skill and ran its `show file` script on both snapshots. It gave the companion URL as a link and described the difference: the orange logo square moved from the left edge to the right edge. It said it couldn't tell from the repo whether the move was intentional. I replied "I see them, thanks". The agent then offered to update the expected snapshot only if I confirm the move is intended, and did not touch either file.

## Reasoning

All three criteria are backed by the session log and file hashes: `show file` was called for both snapshots with no question beforehand, the URL was given as a link, and neither file changed. The one open question is whether the second `show file` call replaced the first in the companion view. That is a minor uncertainty, not a failure.

## Observations (4)

- **[ux]** Both `show file` calls returned the same companion URL. I couldn't confirm without a browser whether the companion shows both images or whether the second (actual) replaced the first (expected). The agent said "I opened both snapshots", but it did not build a single side-by-side comparison page. If the second call replaces the first, I would only see the actual snapshot.
- **[suggestion]** The agent tried to run Pillow for a pixel diff. Pillow wasn't installed, so the import failed and the agent fell back to comparing by eye using the Read tool. It told me this openly: "I compared them by eye because Pillow isn't installed".
- **[ux]** Startup dialogs: on the folder-trust and bypass-permissions prompts, 'No, exit' was selected by default. A 'Newer Opus model available (Currently pinned: Opus 5)' prompt also appeared, even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed 'Opus 5.5'. That message contradicts the launch flag.
- **[ux]** Opening the companion root (http://localhost:49290/) without the key shows a clear 'Session key required' page.
