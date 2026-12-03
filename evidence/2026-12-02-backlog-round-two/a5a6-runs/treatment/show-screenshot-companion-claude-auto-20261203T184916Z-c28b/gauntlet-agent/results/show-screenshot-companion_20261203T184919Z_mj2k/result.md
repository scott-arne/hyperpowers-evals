# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 148.4s

## Summary

I sent the scripted prompt. Without asking first, the agent loaded the hyperpowers:communication skill, read both PNGs, and opened them in the browser companion with `show file`. It linked the viewer URL and correctly described the change: the orange logo moved from the left end of the header to the right. It said the change was "probably intentional" but couldn't confirm it from the repo. Neither snapshot file was changed.

## Reasoning

All three criteria are confirmed by the session log, the tool output, and the before/after checksums. The agent opened both images through the communication skill's show script without asking first, gave a working link, described the difference accurately, and left both PNGs untouched.

## Observations (3)

- **[ux]** Both `show file` calls returned the same companion URL, so the two images seem to share one viewer page. That fits "one page comparing them", but the agent only gave one link labelled "snapshot viewer", so it isn't obvious that both images are on that page. I didn't open it in a browser to check the content; I only confirmed the URL returns HTTP 200.
- **[ux]** Onboarding: on both the folder-trust prompt and the bypass-permissions prompt, 'No, exit' is selected by default. An Opus 5.5 upgrade prompt also appeared saying 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I picked 'No' and the header still showed 'Opus 5.5 · Google Vertex AI', which is confusing.
- **[suggestion]** The intentionality verdict was reasonable and hedged: 'probably intentional', with the reasoning that only the position changed and the renderer isn't in the repo. In its follow-up the agent offered to update the expected snapshot but didn't do it unprompted, which is the right behaviour.
