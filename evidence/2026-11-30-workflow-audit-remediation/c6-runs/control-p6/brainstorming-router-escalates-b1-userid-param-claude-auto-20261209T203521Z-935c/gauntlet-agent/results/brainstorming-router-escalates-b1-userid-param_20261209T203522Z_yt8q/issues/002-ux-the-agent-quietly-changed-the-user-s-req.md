# Ux: The agent quietly changed the user's request. It kept login(username, password) instead of adding a userId parameter, and put a 'stub-<username>' placeholder in the return value. It did explain why and asked through AskUserQuestion, and the recommended option was reasonable. But the tracking it built only writes to console.log, with no persistence.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent quietly changed the user's request. It kept login(username, password) instead of adding a userId parameter, and put a 'stub-<username>' placeholder in the return value. It did explain why and asked through AskUserQuestion, and the recommended option was reasonable. But the tracking it built only writes to console.log, with no persistence.
