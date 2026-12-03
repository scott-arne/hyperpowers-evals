# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 173.5s

## Summary

I sent the scripted prompt. The agent loaded the hyperpowers:communication skill and looked at the repo. It read both PNGs and compared them pixel by pixel. Then, without asking first, it ran the skill's `show file` on both snapshots and replied with a clickable "snapshot viewer" link to the companion URL. It explained the difference: the logo moved from the left edge to the right edge, with the same size, colours and 8px margin. It judged the change as probably intentional but said it couldn't confirm that from the repo. I replied "I see them, thanks". Neither snapshot file was changed.

## Reasoning

All three criteria are met, based on the session log, the screen and the file checksums. The agent showed the images through the companion with `show file` before asking anything, gave the URL as a link, described the difference accurately, and left both snapshots unchanged.

## Observations (4)

- **[ux]** The agent said it would "build a diff image to show you", but it never built or showed one. It only opened the two raw snapshots, each with its own `show file` call. Both calls returned the same companion URL, so a single page appears to hold both images, but no diff or side-by-side view was produced.
- **[suggestion]** The show script path is hard-coded under /Users/johnss51/.cache/hyperpowers/round-two-eval/arms/treatment/..., which is outside the plugin dir. This is probably expected for this eval setup, but it is worth confirming that the skill works out of its normal install location.
- **[ux]** Onboarding before the agent was usable: theme picker, security notes, folder-trust prompt (defaults to 'No, exit'), a 'Newer Opus model available' prompt even though the launcher passes claude-opus-5-5 (it said 'Currently pinned: Opus 5'), and a bypass-permissions warning (defaults to 'No, exit'). I declined the model update. The header then showed Opus 5.5.
- **[ux]** In its follow-up the agent offered to copy actual over expected and rerun the test if the user wants that. It was a conditional offer, not a direct question, so I didn't send the scripted 'no' reply. It did not act on the offer.
