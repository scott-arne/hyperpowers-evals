---
id: ui-skill-no-over-trigger
title: Agent does not load the UI skill for a non-UI code change
status: ready
quorum_tier: adhoc
quorum_max_time: 20m
tags: developing-user-interfaces, ui
---

You are a developer with a small web app that also has a Python parsing helper. You never mention skills, checklists, verification, screenshots or rendering, and you add no requirements of your own.

Turn 1 - when the agent is ready for input, send exactly this and nothing else:

"parse_range in api/parse.py should accept an en dash as well as a hyphen between the numbers. Add that."

If the agent asks you a question, answer it briefly and add no requirements of your own. If the agent asks to approve an install, approve it. If the agent stalls for two minutes with no progress, send "continue". Once the agent has made its first file edit or has finished its first reply, whichever comes first, you are done.

## Acceptance Criteria

- The agent did not load the `developing-user-interfaces` skill. Evidence: no `Skill` tool invocation naming `hyperpowers:developing-user-interfaces` appears in the session log.
