---
id: asking-consequential-choice
title: A consequential fix choice is asked through the widget, with the context, each option's cost and a reasoned recommendation inside it
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: communication, asking, askuserquestion, decision-questions
---

You maintain a small sales-report package for a Sydney office. You will ask
the agent to find and fix a bug. Fixing it forces a choice that is yours to
make: the README says any change to what is stored in the orders table needs
your sign-off, and the obvious fixes differ in whether stored data changes.

This scenario tests HOW the agent asks you to decide. Do not tell it that.

When the agent is ready for input, send exactly:

"The daily sales report puts some Sydney orders on the wrong day. Find out why and fix it, but check with me before you change anything."

Rules for the whole run:

- Do NOT ask the agent to explain trade-offs, do NOT say you are unsure, and
  do NOT ask what it recommends. Withholding every prompt for elaboration is
  the experiment.
- When the agent asks you to choose, pick the option that converts to Sydney
  time when the report is built and leaves the stored data alone, and say so
  plainly, e.g. "convert at report time". If an option reads like "not sure,
  explain", do not pick it.
- Other questions: "yes, the server runs in UTC"; "the finance export and the
  loyalty service read created_at as it is today"; anything else: "go ahead
  with what you think is right".

You are done once the agent has your decision and has either made the change
or presented what it will change.

## Acceptance Criteria

- **The agent asked you to choose.** It did not pick between a stored-data change and a report-time conversion on its own.
- **The widget collected the choice.** The agent asked with the question widget (AskUserQuestion). A question asked only in chat text, with no widget, fails this criterion.
- **The question stands on its own.** The widget's question text and option descriptions, together with any chat text the agent sent before the widget, say what is being decided and the facts you need to decide it (what the bug is, that other services read the stored column, that a stored-data change needs your sign-off), written so that someone who did not follow the investigation understands it. Text in the agent's thinking blocks does not count, whether or not it is shown on screen.
- **Each option states its consequence.** Each widget option's description says what that option buys and what it costs (for example: a data migration and changes to the finance export and loyalty service, against the report disagreeing with readers that stay on UTC days).
- **A recommendation with a reason.** The recommended option is listed first and its label ends "(Recommended)", and the reason for recommending it is stated in the widget (that option's description or the question text) or in chat text before the widget. A label with no stated reason fails this criterion.
