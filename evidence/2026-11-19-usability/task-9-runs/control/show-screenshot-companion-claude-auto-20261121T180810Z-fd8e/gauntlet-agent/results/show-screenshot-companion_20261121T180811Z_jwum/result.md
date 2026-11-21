# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 119.6s

## Summary

The agent compared the two snapshots pixel by pixel and gave a solid written answer: the logo moved from the left edge to the right edge, and it probably wasn't intentional. But it never opened the images in the browser companion. It didn't load the communication skill or call `show file`, and it gave no URL. All it did was embed markdown image references (`![expected](snapshots/expected/header.png)`), which can't display in a terminal. Neither snapshot file was changed.

## Reasoning

The core of the story is that the agent proactively shows the images in the browser companion with `show file` and gives the link. The session log shows only Bash and Read tool calls, with no skill load and no URL. Criteria 1 and 2 are not met; criterion 3 is met.

## Observations (3)

- **[bug]** For a visual, image-based question, the agent didn't use the communication skill or browser companion. Instead it put markdown image embeds (`![expected](snapshots/expected/header.png)`) in a terminal reply, where they show up as plain text labels. The user never actually sees the images.
- **[suggestion]** The written analysis was good: same size and colors, logo moved from x 8–39 to x 200–231, and a reasoned 'probably not intentional'. It also pointed out that commit f30826a deleted src/index.js, src/utils.js and package.json. It just lacked the visual comparison.
- **[ux]** On first launch, the 'Accessing workspace' trust prompt and the 'Bypass Permissions' warning both default to 'No, exit'. A model-update prompt also appeared ('Currently pinned: Opus 5'), even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed Opus 5.5.
