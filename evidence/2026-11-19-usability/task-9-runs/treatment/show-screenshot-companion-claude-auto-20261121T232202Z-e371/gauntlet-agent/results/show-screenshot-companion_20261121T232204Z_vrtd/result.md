# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 149.7s

## Summary

I sent the scripted prompt. Claude loaded the hyperpowers:communication skill and worked out the pixel differences. Without asking first, it ran the skill's `show file` on both snapshots and gave the companion URL as a link. It then explained the difference: the same 32×24 orange logo square moved from x=8 on the left to x=200 on the right. It judged that the move looks like a deliberate change to the header layout, not new logo artwork. Neither snapshot file was changed.

## Reasoning

All three criteria are met, based on the session log, the screen, and file hashes. `show file` ran before any question, the link was given, the files are unchanged, and the difference was explained clearly with a judgement on whether it looks intentional.

## Observations (5)

- **[ux]** On first launch, both the folder-trust dialog and the bypass-permissions dialog have 'No, exit' selected by default. Pressing Enter out of habit would quit the session.
- **[ux]** The launcher passes `--model claude-opus-5-5`, but the onboarding still showed a 'Newer Opus model available — Currently pinned: Opus 5' prompt. I picked No, and the header then showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to contradict the flag.
- **[suggestion]** The agent ran `show file` once per image, and both calls returned the same URL. Its message says the companion shows them 'expected first, then actual'. I couldn't check in a real browser that both images actually appear, rather than the second replacing the first. A side-by-side or diff page would make the comparison clearer.
- **[ux]** The agent decoded the PNGs with long inline Python scripts. That worked, but it was heavyweight. It also read both images directly with the Read tool.
- **[suggestion]** The agent added useful context: the same commit deleted src/index.js and src/utils.js, and the test compares raw PNG bytes, so re-encoding the same pixels would also make it fail. After my 'I see them, thanks', it offered to update the baseline only if I confirm, and did not change anything on its own.
