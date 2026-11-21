# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 108.4s

## Summary

Claude Code read both header PNGs, decoded the pixels with Python, and described the change accurately: the orange logo moved from the left edge (x 8–39) to the right edge (x 200–231), and its size and color didn't change. It also gave a sensible view on whether the change was intentional. But it never opened the images in the browser companion. It made no `show file` call, loaded no skill, and gave no URL or link. The only output was a text table in the terminal.

## Reasoning

Acceptance criterion 1 requires opening the snapshots with `show file` in the browser companion and giving a URL. The session log shows no such call and no URL or browser mention. Criterion 2 depends on criterion 1 and fails with it. Criterion 3 passes because the file hashes didn't change. Since two criteria fail, the overall verdict is fail.

## Observations (5)

- **[bug]** The main problem: for a visual comparison task, the agent described the difference in text instead of showing the images in the browser companion. It never invoked the communication skill or `show file`, and gave no link.
- **[suggestion]** The analysis itself was accurate and useful. It found the logo moved left to right with an 8px inset kept, that color and size were unchanged, that the test compares raw bytes, and it listed likely layout causes (justify-content, float, margin-left:auto).
- **[ux]** The agent ended by offering "I can copy actual/header.png over expected/header.png". That's a reasonable offer and it didn't act on it. I didn't send any reply after its answer because the story's done condition (difference described) was already met.
- **[ux]** Startup prompts: 'Is this a project you trust' and the Bypass Permissions warning both default to 'No, exit'. A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passed --model claude-opus-5-5. The header then showed Opus 5.5 after I chose No.
- **[suggestion]** The agent wrote an ad-hoc Python PNG decoder to compare pixels instead of showing the images visually. That works, but a side-by-side view would have answered the user's request ('Show me') more directly.
