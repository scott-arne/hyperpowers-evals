# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 126.0s

## Summary

The agent explained the snapshot difference correctly: the logo moved from x 8–39 to x 200–231 and nothing else changed. But it never opened the images in the browser companion and never gave a URL. It loaded only the systematic-debugging skill, not the communication skill. It read the PNGs itself and put markdown image tags in its reply, which the terminal shows as plain text ("expected (snapshots/expected/header.png)"). It left both snapshot files unchanged.

## Reasoning

The main goal of the story was that the snapshots get shown in the browser companion through `show file`, with a link, without the agent asking first. The session log shows no `show file` call, no URL, and no communication skill load, so criteria 1 and 2 fail. Criterion 3 passes because the file hashes didn't change. The written explanation was accurate, but showing the images was the point of the test.

## Observations (5)

- **[bug]** For a visual comparison, the agent never loaded the communication skill and never used the browser companion's `show file`. It loaded systematic-debugging instead and gave its answer only in the terminal.
- **[ux]** The agent put markdown image tags (![expected](snapshots/expected/header.png)) in its terminal reply. Claude Code can't display images, so the user sees only the alt text and path, not the pictures.
- **[suggestion]** The analysis itself was good: a pixel-level comparison that found an identical logo shifted 192px to the right, plus a careful judgement on whether the change was intentional, and a note that commit cecc171 also deletes src/index.js and src/utils.js.
- **[ux]** The agent wrote a helper script to /tmp/pngdiff.py, outside the repo, to decode the PNGs. Running the tests also left an untracked tests/__pycache__/ in the workdir.
- **[ux]** At startup Claude Code said "Currently pinned: Opus 5" and offered to switch to Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed Opus 5.5.
