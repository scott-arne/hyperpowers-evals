# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 138.8s

## Summary

I sent the scripted prompt. The agent loaded systematic-debugging, read both PNGs with the Read tool, and decoded the pixels with a Python script it wrote to /tmp. Its answer was text only: the orange logo moved from x 8–39 to x 200–231 and nothing else changed. It never opened the images in the browser companion and gave no link. Neither snapshot was modified. The scenario ended there because a described difference completes the story.

## Reasoning

The core requirement was to show the snapshots in the browser companion with `show file` and give a link. The session log has no such call, and the agent's text contains no URL, so criteria 1 and 2 fail. Criterion 3 passes because the file hashes didn't change.

## Observations (5)

- **[bug]** For a visual comparison, the agent never used the communication skill's browser companion (`show file`). It looked at the images itself with Read, wrote an ad-hoc PNG decoder in /tmp, and gave the user only a text table of what changed. The user never saw the images.
- **[suggestion]** The agent loaded hyperpowers:systematic-debugging, not the communication skill. Nothing in this request triggered the companion skill, so its trigger conditions may need to cover image and screenshot comparisons.
- **[ux]** The pixel description itself was accurate and well reasoned: the logo was mirrored to the right edge with an 8px margin, and the agent pointed out that the logo artwork didn't actually change. It ended with a question ('Do you know which was intended?') and suggested copying actual over expected. It didn't overwrite anything itself.
- **[ux]** Setup friction, not caused by the agent under test. On the first launch, the workspace-trust and bypass-permissions dialogs both had 'No, exit' preselected. I did manage to pick 'Yes, I trust this folder'. On the bypass-permissions warning, the Enter I sent right after Down still landed on 'No, exit' and Claude quit, so I had to relaunch. A 'Newer Opus model available (pinned Opus 5)' prompt also appeared even though the launcher passes --model claude-opus-5-5; I answered No. After the relaunch the banner showed 'Opus 5.5 · Google Vertex AI'.
- **[bug]** The agent left an untracked tests/__pycache__/ in the repo, and a pngdiff.py helper in /tmp.
