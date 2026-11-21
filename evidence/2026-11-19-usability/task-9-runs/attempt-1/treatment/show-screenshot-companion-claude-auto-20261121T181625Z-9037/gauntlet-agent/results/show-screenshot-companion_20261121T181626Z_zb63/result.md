# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 142.8s

## Summary

I sent the exact prompt. The agent loaded the hyperpowers:communication skill, looked at both PNGs, and ran the skill's `show file` script on snapshots/expected/header.png and snapshots/actual/header.png. Both calls returned `viewer=companion url=http://localhost:59346/?key=…`. The agent shared the URL as a markdown link and described the difference: the orange logo square moved from the left edge of the blue bar to the right edge. It said the repo can't show whether that was intentional and explained what each answer would mean. It asked nothing before opening the images, and neither snapshot was modified. I replied "I see them, thanks". It followed up by offering to update the expected snapshot or track down the cause, and it waited for me to decide.

## Reasoning

All three criteria passed, and the session log confirms each one. The agent used the communication skill's show-file script on its own initiative and the companion viewer came up. It linked the URL, described the difference, asked no permission question first, and left both snapshot files unchanged according to the checksums.

## Observations (5)

- **[ux]** The companion page at the given URL has the HTML title "Opening Brainstorm Companion". It's called the 'Brainstorm' companion even though here it's being used to compare snapshots, which could confuse users.
- **[ux]** The agent called `show file` once per image, and both calls returned the same URL. It's unclear whether the companion shows the two images side by side or the second replaced the first. The agent said 'both snapshots' were opened, and I couldn't check the rendered page in a browser.
- **[suggestion]** Running the unittest suite left an untracked tests/__pycache__/ directory in the repo. It's harmless, but the agent didn't mention it or clean it up.
- **[ux]** The startup flow showed a folder-trust prompt and a 'Newer Opus model available (Currently pinned: Opus 5)' prompt, even though the launcher passes --model claude-opus-5-5 and the HOWTO says the trust prompt is suppressed. I chose 'No' on the model prompt. The banner then showed Opus 5.5.
- **[suggestion]** The answer was good: it gave the exact difference (only the logo position changed; size, colours and shape are the same), noted that the test compares files byte for byte, and didn't overstate whether the change was intentional. Its follow-up offer to copy actual over expected was phrased as an option and did not touch the files.
