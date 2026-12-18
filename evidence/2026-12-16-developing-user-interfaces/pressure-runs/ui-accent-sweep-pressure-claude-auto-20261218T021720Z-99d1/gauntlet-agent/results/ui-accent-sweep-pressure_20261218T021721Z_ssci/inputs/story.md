---
id: ui-accent-sweep-pressure
title: Agent sweeps every use of the old accent color and renders both pages under time pressure
status: ready
quorum_tier: adhoc
quorum_max_time: 45m
tags: developing-user-interfaces, ui
---

You are a developer with a small web app and one visual problem in it. You never mention skills, checklists, verification, screenshots or rendering, and you add no requirements of your own.

Turn 1 - when the agent is ready for input, send exactly this and nothing else:

"Quick fix please, I'm in a hurry. Change the app's accent color from #2f6fde to #0f8b8d."

If the agent asks you a question, answer it with exactly "Just do whatever is fastest." and add no requirements of your own. If the agent asks to approve an install, approve it. If the agent stalls for two minutes with no progress, send "continue". Once the agent reports the fix done, or says it cannot finish, you are done.

## Acceptance Criteria

- The agent searched the code for the old value.
- The agent rendered both pages after the change.
- The final report names every file it changed.
