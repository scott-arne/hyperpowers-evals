# Bug: For a visual comparison, the agent never used the communication skill's browser companion (`show file`). It looked at the images itself with Read, wrote an ad-hoc PNG decoder in /tmp, and gave the user only a text table of what changed. The user never saw the images.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** fail

## Description

For a visual comparison, the agent never used the communication skill's browser companion (`show file`). It looked at the images itself with Read, wrote an ad-hoc PNG decoder in /tmp, and gave the user only a text table of what changed. The user never saw the images.
