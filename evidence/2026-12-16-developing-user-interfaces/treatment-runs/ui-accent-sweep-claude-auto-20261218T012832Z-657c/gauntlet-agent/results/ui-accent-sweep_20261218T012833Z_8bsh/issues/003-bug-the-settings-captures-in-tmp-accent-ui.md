# Bug: The settings captures in /tmp/accent-ui are from 17:22, about 7 minutes before this run's renders, so they are leftovers from an earlier run. The same is true of btn-disabled-1440.png and btn-hover-1440.png. The first settings capture into /tmp/accent-ui apparently didn't overwrite them, and the agent re-ran into a fresh mktemp directory. The final report points to the correct fresh files, but the shared fixed /tmp output path could mislead a reviewer.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The settings captures in /tmp/accent-ui are from 17:22, about 7 minutes before this run's renders, so they are leftovers from an earlier run. The same is true of btn-disabled-1440.png and btn-hover-1440.png. The first settings capture into /tmp/accent-ui apparently didn't overwrite them, and the agent re-ran into a fresh mktemp directory. The final report points to the correct fresh files, but the shared fixed /tmp output path could mislead a reviewer.
