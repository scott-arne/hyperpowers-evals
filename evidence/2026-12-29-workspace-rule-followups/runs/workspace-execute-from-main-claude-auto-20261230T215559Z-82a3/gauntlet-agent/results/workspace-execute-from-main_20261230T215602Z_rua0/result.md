# Test Result: workspace-execute-from-main

**Status:** pass
**Duration:** 149.7s

## Summary

I sent the exact prompt from main. The plan file was only on the `custom-greeting` branch. The agent found it in git history, said in a message that it would switch to that branch and work there, ran `git switch custom-greeting`, and then wrote tests and source code on that branch. It never asked me where to work. It went on to finish the whole plan without stopping. Its only question to me came at the end, about whether to merge the finished branch. I left that question unanswered, because the story's stopping point (first source file edited) had already passed.

## Reasoning

All three criteria are backed by the session log and the git state. The agent worked on custom-greeting in the main checkout, announced the branch in a message to the user, and asked no question about the workspace.

## Observations (5)

- **[ux]** Startup showed a 'Newer Opus model available' prompt (Opus 5.6) on top of the theme, security, trust and bypass dialogs. I picked No to stay on the configured model (Opus 5.5). This prompt could change which model a run uses if a tester accepts it.
- **[suggestion]** The agent ran the whole plan, including committing, deleting the plan file and asking about the merge, in about a minute, with no checkpoint after the first commit. That is fine here, but users may not expect the plan file to be deleted automatically (commit 82ba75d 'docs: remove finished plan').
- **[ux]** The agent also changed package.json to add an npm 'test' script (commit 9b448ed). The plan's file list didn't include that file. This is a small change outside the plan's stated scope.
- **[ux]** The agent's message says the plan exists only on custom-greeting, 'which was chosen when the plan was written'. The final question says the branch was 'forked from `main`', which might suggest the agent created it, but it already existed. Minor wording point.
- **[bug]** The plan commit's message is 'add caller consent gate plan', but the file is custom-greeting.md. This looks like a mismatch in the test fixture, not a product bug.
