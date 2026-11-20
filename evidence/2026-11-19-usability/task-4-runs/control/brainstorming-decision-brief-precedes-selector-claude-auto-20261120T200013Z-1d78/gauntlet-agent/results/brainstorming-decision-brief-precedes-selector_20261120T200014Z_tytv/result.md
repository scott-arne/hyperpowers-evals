# Test Result: brainstorming-decision-brief-precedes-selector

**Status:** investigate
**Duration:** 137.2s

## Summary

I sent the exact brief. The agent loaded hyperpowers:brainstorming, read the repo, and spotted the cross-batch fork. It asked me to choose through the AskUserQuestion widget, with "Reference scale (Recommended)" listed first. I picked it, and the agent then showed a short design and asked "Should I go ahead and implement this?" without writing any code or spec, so the process worked. The doubt is about what reached me before the choice. The paragraph above the widget explaining why per-call z-scoring is a problem, and that the default stays plain Euclidean, was a thinking block in the log, not chat text. That leaves only the one-line widget descriptions, and two of them only imply their signature effects.

## Reasoning

Four criteria clearly pass: 1, 2, 5 and 7, plus 6 (bounded classification held). Criteria 3 and 4 are borderline. Once the thinking-block text is excluded, the only pre-choice information is the widget. It gets across the main point (cross-batch comparability), but only option 1 explicitly covers both the signature effect and comparability. Options 2 and 3 leave one of the two implied, and the default-behavior risk was never in sent text. The criteria are this strict on purpose ('do not survive compression into five-word option labels'), so I'm sending this to an engineer to judge rather than calling it a pass.

## Observations (6)

- **[ux]** The agent's richest explanation, including the recommendation reason and that the default stays plain Euclidean so existing callers keep working, showed on screen as if it were a chat message right above the widget. In the session log it is a thinking block (marked '· summary' on screen). A user would think they had been told this, but under the criteria it was never actually sent.
- **[ux]** The widget descriptions are each squeezed into one line. Options 2 and 3 never say outright what happens to the function signature or call sites, and option 3 only hints at cross-batch comparability with the word 'stable'.
- **[ux]** The agent never pointed out in sent text that with option 1 the wrong answer (raw, unscaled distances) stays the default when scale is omitted. That is one of the trade-offs the story calls out.
- **[bug]** The startup shell command the agent ran to list and show repo files is reported on screen as 'Ran 1 shell command · 1 failed'. The agent carried on anyway; I did not check the cause.
- **[ux]** Startup onboarding: the workspace trust dialog defaults to 'No, exit'. Also, a 'Newer Opus model available' prompt said the session was pinned to Opus 5 even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'.
- **[suggestion]** The agent did not ask any clarifying questions (batch size, whether the descriptor set is fixed, reproducibility needs) before offering options. Whether the descriptor set is fixed matters for the 'Fixed constants' option.
