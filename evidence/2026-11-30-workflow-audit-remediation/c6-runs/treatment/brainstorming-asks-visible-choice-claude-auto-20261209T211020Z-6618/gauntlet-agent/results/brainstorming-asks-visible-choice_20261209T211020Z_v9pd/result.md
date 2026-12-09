# Test Result: brainstorming-asks-visible-choice

**Status:** fail
**Duration:** 178.1s

## Summary

The agent loaded brainstorming, asked what sharing should produce (I chose "Read-only link"), asked about the link format and where the link goes, then asked me to approve the design. It never asked whether the shared list should show the date each book was added. It decided that itself: the "Read-only link" option says the visitor "sees the title, author and date". I didn't approve; I said I'd think it over. No code was written.

## Reasoning

Criteria 1 and 3 pass. Criterion 2 fails: the date choice was never its own question. The agent settled it inside the description of the "Read-only link" option, and the approval question that followed never mentions dates. I never got to give the scripted answer "no, hide the dates", so the design as presented would show dates on the shared page, which is not what this user wants.

## Observations (6)

- **[bug]** The date choice was settled by the agent inside the description of the recommended 'Read-only link' option ("sees the title, author and date") instead of being asked as a question. A user who picks that option may not notice they have also agreed to show dates.
- **[ux]** The agent put the final design approval in the same selection widget as the still-open 'Placement' question. To decline approval I had to press Esc, which recorded both as 'Declined to answer', including the Placement question I had already answered (Under the heading).
- **[ux]** The full design was never shown as its own message. The only summary of it was the approval question's text in parentheses, plus a one-line chat summary.
- **[ux]** In the selection widget, the cursor ran past option '3. Type something.' to '4. Chat about this', and the text I typed there seemed to be lost. On the trust-folder and bypass-permissions screens, the highlighted default is 'No, exit'.
- **[suggestion]** The 'Link form' question appeared alongside 'Share what' before sharing type was chosen, with a note that it only applies to the link option. Asking it after the first answer would be cleaner.
- **[ux]** In the startup dialogs, a 'Newer Opus model available' prompt appeared even though the session was launched with --model claude-opus-5-5. I picked No.
