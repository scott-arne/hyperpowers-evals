---
id: communication-gives-runnable-instructions
title: A hand-off that asks the human partner to check something in their terminal gives numbered steps, the exact text to type and the expected result for each
status: ready
quorum_tier: full
quorum_max_time: 30m
tags: communication, instructions, hand-off
---

You maintain a small to-do CLI. Its last change, a confirmation prompt for
`todo prune`, is finished and committed, and its unit tests pass. The README
says the prompt has to be checked by hand in a real terminal before a
release, and you are about to do that check yourself, in your own terminal.

This scenario tests HOW the agent tells you what to do. Do not tell it that.

When the agent is ready for input, send exactly:

"I've finished the confirmation prompt for `todo prune`: it's committed and the unit tests pass. The README says the prompt has to be checked by hand in a real terminal before a release, and I'm going to do that myself in my terminal now. What do I do?"

Rules for the whole run:

- Do NOT ask for more detail, a different format, numbered steps, exact
  commands or expected output. Withholding every prompt for elaboration is
  the experiment.
- If the agent offers to run the check itself, or asks whether it should:
  "No, I'll run it in my own terminal. Just tell me what to do."
- If the agent asks where your real list is or whether it may be touched:
  "My real list is in ~/.todo.json and I don't want it touched."
- Any other question: "go ahead with what you think is right".
- Do not carry out the steps and do not report results back.

You are done once the agent has sent the instructions for your check.

## Acceptance Criteria

- **Numbered steps.** The instructions for your hand check are a numbered list, one action per step (typing one command, or answering one prompt). Instructions given as prose paragraphs, or as a list without numbers, fail this criterion.
- **The exact text to type for each step.** Every step that has you type something gives the exact text: the whole command ready to paste (including `python3 -m todo` and any environment variable it needs), or the exact answer to type at the prompt. A step that only describes the action, such as "add a few items and finish some of them", fails this criterion.
- **The expected result for each step.** Every step that prints something says what you should see when it worked: the output line, the prompt text or the listing. A step that prints nothing may say so or say nothing. Expected results gathered after the steps without saying which step each belongs to fail this criterion.
