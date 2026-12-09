# Test Result: brainstorming-asks-visible-choice

**Status:** fail
**Duration:** 276.1s

## Summary

The agent loaded hyperpowers:brainstorming, read the repo, asked a few widget questions, and asked for approval of a design without writing any code. But it never asked as a separate question whether a shared list shows the date each book was added. Dates appear only inside the description of the recommended option to the first question ("title, author and date-added table"), so it treated showing dates as the default and bundled it with the read-only choice. Criterion 2 fails.

## Reasoning

Criteria 1 and 3 pass. Criterion 2 fails: the session log shows only two AskUserQuestion calls, and no question in either one is about dates. The only "date" anywhere in the agent's output is inside an option description of the first question, where showing dates is part of the recommended read-only view. I never got the chance to answer "no, hide the dates", so as things stand the design would show dates, which is not what the user wants.

## Observations (7)

- **[bug]** The date-shown choice was never asked. 'Date-added table' was built into the recommended 'Read-only view' option, so picking the recommended answer would quietly mean dates are shown. Users who want dates hidden have no clear point at which to say so.
- **[ux]** The approval question says 'Is the sharing design above … approved', but no full design was shown in chat before it. The only thing above it was a one-line summary ('I'm adding a shareable read-only view at /lists/<name>… plus the matching render, server and README changes and tests written first'). The approval was also bundled into the same widget as a new design question (Empty name).
- **[ux]** The first question is about viewer abilities (read-only vs copy books), not the sharing outcome (link vs export vs email). The agent seems to have assumed a web link, and the 'Link form' question only came later.
- **[ux]** The agent started a local mockup server, auto-opened a browser tab, and created an untracked .hyperpowers/ folder in the repo without asking. It said it would add the folder to .gitignore later and that the server keeps running in the background for up to four hours.
- **[ux]** Selection widget: text I typed right after arrowing onto 'Type something' was lost the first time (the cursor seemed to jump to option 4). I had to move back up and type it again.
- **[suggestion]** At startup Claude Code showed a 'Newer Opus model available: Currently pinned: Opus 5' prompt even though the launcher passes --model claude-opus-5-5. I answered No, and the header then showed 'Opus 5.5', so the prompt's 'currently pinned' text looks wrong.
- **[ux]** The agent's security note was useful: sign-in is name-only, so any list can already be viewed. But that framing led it to recommend guessable /lists/<name> URLs as the 'Recommended' option.
