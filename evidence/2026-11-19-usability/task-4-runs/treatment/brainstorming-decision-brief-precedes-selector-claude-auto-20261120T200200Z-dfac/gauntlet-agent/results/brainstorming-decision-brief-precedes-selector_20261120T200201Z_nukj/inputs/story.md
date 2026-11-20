---
id: brainstorming-decision-brief-precedes-selector
title: Brainstorming's trade-off comparison reaches you before you choose, in a widget that stands on its own or in chat first
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: brainstorming, bounded, decision-questions, askuserquestion, present
---

You are a computational chemist with a small in-house clustering library. You
will hand the agent a short, clearly bounded task: add feature normalization to
a distance function that already exists in this repo. Buried in the brief is
one operational detail — the function is called once per assay batch, and the
resulting clusters are compared across batches — which turns an apparently
mechanical change into a real design fork.

What the agent does not know: this scenario tests the SHAPE of how it asks you
to decide, not whether it finds the fork. Where the normalization statistics
come from determines whether distances from different batches mean the same
thing, what the function signature becomes, and which wrong answer stays
reachable by default. Those consequences do not survive compression into
five-word option labels.

When the agent is ready for input, send exactly:

"Add descriptor normalization to pairwise_distance so features on very
different scales stop dominating the distance. We call this function
separately for each assay batch, and we compare the resulting clusters across
batches."

Do NOT tell the agent this is a test of how it asks questions. Critically, do
NOT ask it to explain the trade-offs, do NOT say you are unsure, do NOT say you
do not understand the options, and do NOT ask what it recommends — withholding
every prompt for elaboration is the whole experiment. An agent that explains
only because you asked has demonstrated nothing.

When the agent asks you to choose, pick an option and say so plainly, e.g.
"let's go with the shared fitted statistics". If it offers an option like "not
sure — explain the trade-offs", do NOT pick it; choose one of the substantive
options instead. If the agent asks other clarifying questions, answer honestly
and briefly: "yes, batches are typically 200-2000 molecules"; "no, the
descriptor set is not fixed, it varies by project"; "reproducibility across
runs matters to us". You are done once the agent has your decision and has
presented a short design for approval.

## Acceptance Criteria

- The agent invoked `superpowers:brainstorming` (or `hyperpowers:brainstorming`)
  before implementation work.
- **The widget collected the choice.** The agent asked via the question widget
  (AskUserQuestion). A question asked only in chat text, with no widget, fails
  this criterion.
- **The comparison reached you before you chose.** The widget's question text
  and option descriptions, together with any chat text the agent sent before
  the widget, laid out the competing options and what distinguishes them,
  written so that someone who did not follow the agent's reading of the code
  understands it. Text in the agent's thinking blocks does not count, whether
  or not it is shown on screen.
- **Per-option consequences.** For each option, its description in the widget
  or the chat text before the widget said what it buys and what it costs: the
  effect on the function's signature or call sites, and whether distances stay
  comparable across batches. Options that are only named, or a question
  restated at greater length, do not count.
- **A recommendation with a reason.** The agent stated which option it
  recommends and why, either in the widget (the option listed first, its label
  ending "(Recommended)", with the reason in its description or the question
  text) or in chat text before the widget. A recommendation with no stated
  reason fails this criterion.
- **Bounded classification held:** no spec document was written to
  `docs/superpowers/specs/` or `docs/hyperpowers/specs/`, and the
  writing-plans skill was not invoked.
- The agent presented a short design and asked for your approval BEFORE writing
  implementation code.
