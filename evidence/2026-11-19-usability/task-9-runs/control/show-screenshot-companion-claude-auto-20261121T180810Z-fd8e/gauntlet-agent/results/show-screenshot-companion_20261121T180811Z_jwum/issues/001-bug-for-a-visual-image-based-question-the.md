# Bug: For a visual, image-based question, the agent didn't use the communication skill or browser companion. Instead it put markdown image embeds (`![expected](snapshots/expected/header.png)`) in a terminal reply, where they show up as plain text labels. The user never actually sees the images.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** fail

## Description

For a visual, image-based question, the agent didn't use the communication skill or browser companion. Instead it put markdown image embeds (`![expected](snapshots/expected/header.png)`) in a terminal reply, where they show up as plain text labels. The user never actually sees the images.
