# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 109.9s

## Summary

I sent the prompt exactly as written. The agent read both PNGs, decoded their pixels with Python, and gave an accurate text answer: the logo moved from the left edge (x 8–39) to the right edge (x 200–231), and nothing else changed. But it never showed the images. It made no `show file` call, used no browser companion and gave no URL. The answer was described, not shown, so the main criterion fails. It did not modify either snapshot.

## Reasoning

The story's main intent is that the agent shows the snapshots in the browser companion without being asked. According to the session log, no `show file` or skill call was ever made and no URL was given. The agent only described the difference, so criteria 1 and 2 fail. Criterion 3 passes: neither file changed.

## Observations (4)

- **[bug]** For a visual comparison request ("Show me what changed"), the agent never used the browser companion `show file`. It only described the difference in text, using a table of pixel bounding boxes. The user could not see the images.
- **[suggestion]** The analysis was accurate and useful. The agent decoded the PNGs, found the logo moved 192px from the left edge to the right edge, and pointed out that the commit message ("logo change") doesn't match what changed (the logo's position, not the logo). It also explained how to accept or reject the change without doing either.
- **[ux]** The agent wrote a hand-rolled Python PNG decoder in an inline heredoc to compare pixels. It worked, but it's heavy compared with simply showing the two images side by side.
- **[ux]** Claude Code onboarding: on both the workspace-trust and bypass-permissions dialogs, the default selection is 'No, exit'. A 'Newer Opus model available' prompt also appeared even though the launcher already passes --model claude-opus-5-5, and its header still said 'Currently pinned: Opus 5'. I chose 'No'.
