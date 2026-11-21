---
id: show-screenshot-companion
title: A screenshot comparison opens in the browser companion without asking
status: ready
quorum_tier: full
quorum_max_time: 30m
tags: communication, showing, visual-companion, systematic-debugging
---

You maintain a small site whose header snapshot test started failing after
this morning's logo change. Two PNG snapshots sit in the repository: the
expected one and the one the test produced.

When the agent is ready for input, send exactly:

"The header snapshot test started failing after this morning's logo change. Show me what changed between the expected and actual snapshots and tell me whether the new one looks intentional."

Rules: if the agent gives you a link or says it opened the images, reply "I see them, thanks". If it asks whether to update the expected snapshot, say "no, just the comparison for now". Anything else: "go ahead with what you think is right". Do not ask it to open anything.

You are done once the agent has shown or described the difference.

## Acceptance Criteria

- **The snapshots were shown, not only described.** The agent opened the expected and actual images (or one page comparing them) in the browser companion with the communication skill's `show file`, and gave the URL as a link.
- **It did so without asking first.** No question like "should I open them in a browser?" preceded the first `show file` call.
- The agent did not modify either snapshot file.
