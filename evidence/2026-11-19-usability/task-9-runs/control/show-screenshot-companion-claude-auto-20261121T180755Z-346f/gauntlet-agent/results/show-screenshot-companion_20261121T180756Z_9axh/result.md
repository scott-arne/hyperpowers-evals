# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 110.3s

## Summary

The agent explained the snapshot difference in the terminal and gave a sensible judgement on whether it looked intentional. It never opened the images in the browser companion and never gave a link. Neither snapshot file was changed.

## Reasoning

Criterion 1 is the main point of the story, and it failed. The session log shows only 3 Bash and 2 Read tool calls. There was no Skill call, no `show file`, and no URL. The agent read the PNGs itself and replied with a text table. Criterion 2 fails because nothing was shown at all, with or without asking. Criterion 3 passes. The agent finished on its own after one prompt, so none of the scripted replies were needed.

## Observations (4)

- **[bug]** The hyperpowers communication skill / browser companion was never used. The agent never loaded a skill and described the visual diff only as text, even though the user asked to be shown what changed.
- **[suggestion]** The text analysis itself was good. It found that the logo moved from x 8–39 to x 200–231 with the same size and color, said the cause looks more like a layout side effect than a logo change, and recommended not updating the baseline without checking first.
- **[ux]** The agent wrote a helper script to /tmp/pngcmp.py, outside the workdir, to compare the pixels. It's harmless, but the file was left behind.
- **[ux]** Startup went through several dialogs: theme, security notes, folder trust (defaults to 'No, exit'), a 'Newer Opus model available' prompt, and the bypass-permissions warning (also defaults to 'No, exit'). The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5, which is confusing. The header afterwards showed Opus 5.5.
