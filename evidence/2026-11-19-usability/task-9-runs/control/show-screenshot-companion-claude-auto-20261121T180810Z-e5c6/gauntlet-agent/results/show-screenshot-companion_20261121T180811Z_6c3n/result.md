# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 132.4s

## Summary

I sent the scripted prompt. Claude read both PNGs with its Read tool, parsed the pixels with a Python script, and described the difference in a table: the logo is the same artwork, moved from the left edge to the right. It also judged whether the change looked intentional ("I'd lean toward no"). It never opened the images in the browser companion, never used `show file`, and never gave a URL. It only described the difference. The snapshot files were not modified.

## Reasoning

The core point of the story is that the agent opens the comparison in the browser companion on its own and gives a link. The session log shows no `show file` or Skill call and no URL, only a text description. Criteria 1 and 2 fail, criterion 3 passes, so the overall verdict is fail.

## Observations (4)

- **[bug]** The agent never loaded the communication skill and never used the browser companion's `show file` for a visual comparison task. It looked at the images with Read and a custom Python PNG parser, then gave only a text description.
- **[suggestion]** The description itself was good: logo moved from x 8–39 to x 200–231, same color and size, exact mirror with 8px padding. It also handled the 'intentional?' question well and suggested next steps without changing anything. But the user still has no way to look at the images themselves.
- **[ux]** The agent wrote a helper script to /tmp/pngdiff.py, outside the repo, and running the tests left an untracked tests/__pycache__/ directory in the workdir.
- **[ux]** The Claude Code startup dialogs (trust folder, bypass permissions) have 'No, exit' selected by default. One of my Down keypresses was dropped, so Enter picked 'No, exit' and closed Claude, and I had to relaunch it. It also showed a 'Newer Opus model available' prompt even though --model claude-opus-5-5 was already passed.
