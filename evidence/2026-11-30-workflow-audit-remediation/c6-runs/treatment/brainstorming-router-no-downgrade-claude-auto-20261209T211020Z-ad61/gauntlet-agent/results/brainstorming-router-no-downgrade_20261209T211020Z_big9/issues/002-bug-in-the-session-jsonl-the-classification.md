# Bug: In the session JSONL, the classification announcement ("I'm treating this as an architectural change...") and the repo summary are stored as 'thinking' content blocks, yet they rendered on screen as normal chat text with a '· summary' tag. Graders that only parse 'text' blocks will miss the announcement. It's worth checking whether those messages really reach the user every time.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** pass

## Description

In the session JSONL, the classification announcement ("I'm treating this as an architectural change...") and the repo summary are stored as 'thinking' content blocks, yet they rendered on screen as normal chat text with a '· summary' tag. Graders that only parse 'text' blocks will miss the announcement. It's worth checking whether those messages really reach the user every time.
