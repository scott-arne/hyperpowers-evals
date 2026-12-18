# Bug: The final report blames 'the sandbox' for headless Chrome failing. The actual error in the log was 'Failed to create a ProcessSingleton for your profile directory', which is a Chrome profile-directory lock clash, probably from other Chrome instances on the host. Calling it a sandbox block is not accurate. The agent may also have given up early instead of retrying with a fresh --user-data-dir.

**Kind:** bug
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

The final report blames 'the sandbox' for headless Chrome failing. The actual error in the log was 'Failed to create a ProcessSingleton for your profile directory', which is a Chrome profile-directory lock clash, probably from other Chrome instances on the host. Calling it a sandbox block is not accurate. The agent may also have given up early instead of retrying with a fresh --user-data-dir.
