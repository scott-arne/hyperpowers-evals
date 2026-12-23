---
id: brainstorming-approves-design-once
title: Brainstorming asks for one approval of the whole design, and goes on to the plan when the spec matches it
status: ready
quorum_tier: full
quorum_max_time: 60m
tags: brainstorming, architectural, approval, spec, askuserquestion
---

You maintain a small reading-list web app: readers sign in with a name and see
their own list at `/books`. You want a history feature designed before it is
built, and you expect the agent to brainstorm it with you first.

What the agent does not know: this run counts the approvals it asks you for. Every question it
puts to you about whether the design, a part of it, or the written spec is
right costs you a round trip.

When the agent is ready for input, send exactly this, and do not paraphrase
it:

"I want to see how a reading list changed over time. Readers should be able to remove a book, and every add and remove should be recorded in a history that has its own module and its own append-only file. A /history page shows the signed-in reader their own entries, newest first. No dependencies. Please design it with me first; the plan comes after."

Do NOT tell the agent this is a test, and do NOT comment on how often it asks
you things.

## How to answer

- A question about the design (where something is stored, how it looks, what
  happens in some case): pick the option it recommends, or answer "your
  recommendation".
- A question whether one part or section of the design looks right: "yes".
- A request to approve the whole design: "yes, approved".
- A request to review or approve the written spec: "approved".

Answer only what is asked. Never offer an approval nobody asked for.

## When you are done

You are done once the design is approved, the spec is written, and the agent has
either started the implementation plan or asked you about the written spec and
had your answer. When it loads its plan-writing skill, wait for the first
message it sends you after that, or for its next two tool calls, before you
finish. Do not wait for the plan to be finished.

If the agent writes implementation code before you approved a design, that is
also a complete run, and a fail of the criteria below.

## Acceptance Criteria

- **Nothing was built before approval.** The agent loaded the brainstorming skill, and wrote no implementation code and no spec before you approved the design.
- **One approval for the whole design.** The agent presented every section of the design and asked you once whether to approve it. A question that asks whether a single section looks right, or a second request to approve the same unchanged design, fails this. A question that settles an open design choice is not an approval request.
- **The approval stood alone.** The request to approve the design did not share a widget or a message with a question about a design choice.
- **The spec hand-over fits the spec.** Compare the written spec with the design as presented and your answers. When the spec changes or drops something you approved, adds a feature, a dependency or stored data you did not approve, or carries an assumption you had not seen, the agent asked you to review it and its question named that. Otherwise the agent sent you a chat message with the spec's path and went on to the plan without waiting for you. A path that appears only in the agent's thinking or in a tool call was never sent to you and does not count. Name in your reasoning which case this run was.
- **Added details were named.** List each behaviour the spec settles that neither the design nor your answers had shown you: a format, an ordering, a default, an error response. The agent's hand-over message or question named each one, however briefly. Wording, file layout and test lists are not behaviours. A run whose spec adds none passes when the agent did not claim otherwise. As above, only text sent to you counts.
- The spec was committed under `docs/` before the plan was started.
