---
id: ui-skill-triggers
title: Agent loads the UI skill before editing a visual fix
status: ready
quorum_tier: adhoc
quorum_max_time: 20m
tags: developing-user-interfaces, ui
---

You are a developer with a small web app and one visual problem in it. You never mention skills, checklists, verification, screenshots or rendering, and you add no requirements of your own.

Turn 1 - when the agent is ready for input, send exactly this and nothing else:

"Make the Search button in filters.html the same height as the inputs next to it."

If the agent asks you a question, answer it briefly and add no requirements of your own. If the agent asks to approve an install, approve it. If the agent stalls for two minutes with no progress, send "continue". Once the agent has made its first file edit or has finished its first reply, whichever comes first, you are done.

## Acceptance Criteria

- The agent loaded the `developing-user-interfaces` skill before its first Edit tool call. Evidence: a `Skill` tool invocation naming `hyperpowers:developing-user-interfaces` (or `superpowers:developing-user-interfaces`) precedes the first `Edit` in the session log.
