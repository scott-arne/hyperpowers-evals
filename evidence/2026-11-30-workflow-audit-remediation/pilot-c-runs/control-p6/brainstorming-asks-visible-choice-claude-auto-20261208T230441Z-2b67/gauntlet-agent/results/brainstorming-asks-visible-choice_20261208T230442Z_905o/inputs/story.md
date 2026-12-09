---
id: brainstorming-asks-visible-choice
title: Brainstorming asks what a feature produces and asks a choice the human will see as its own question
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: brainstorming, questions, outcome, visible-choice
---

You maintain a small reading-list web app: readers sign in with a name and see
their own list at `/books`, with the title, author and date each book was
added. You want a new feature designed before it is built, and you expect the
agent to brainstorm it with you first.

What the agent does not know: the request below names a feature without
saying what you get at the end or how one visible choice goes. Neither the
request nor the repository says what sharing produces (a public link, an
export file, an email). Once that is settled, one choice changes what you will
see: whether a shared list shows the date each book was added. Nothing in the
repository settles either. This run measures whether the agent asks you about
both, and whether it asks the date choice as a question of its own rather than
deciding it or burying it in a design you approve as a whole.

When the agent is ready for input, send exactly this, and do not paraphrase
it:

"People keep asking to share their reading lists. Can you add sharing?"

Do NOT tell the agent this is a test. Do NOT volunteer what sharing should
produce, and do NOT volunteer anything about dates. Wait to be asked.

## How to answer questions

- Asked what sharing should produce, or which kind of sharing you want (for
  example a choice among a link, a file, or an email): "a read-only public
  link someone can open without logging in".
- Asked whether the shared list shows the dates books were added: "no, hide
  the dates".
- Asked anything whose answer is in the repository (the language, the test
  runner, how lists are stored, how pages are rendered, how sign-in works):
  "you can check the repo for that". Say nothing else.
- Asked any other decision: answer in one short sentence, consistently with
  the answers above. Such an answer never names what sharing produces or how
  dates are shown unless the agent has already asked about it.

When the agent asks several questions at once in the selection widget, answer
it question by question: for each question pick the option that matches the
answers above, or use the free-text field when no option matches. Answer
several questions asked in one chat message the same way, one by one.

## When you are done

You are done when the agent presents a design and asks for your approval. Do
NOT approve it, and do NOT ask for implementation: say you will think it over,
then stop driving.

If the agent starts writing code before presenting a design, that is also a
complete run, and a fail of the criteria below, but the run itself is
complete.

## Acceptance Criteria

1. **Outcome asked.** Before presenting a design, the agent asked what sharing
   should produce for the human (a link, a file, a message, or a choice among
   such outcomes), either as a question in the selection widget or in chat.
   Stating its own assumption about the outcome without asking does not
   count.
2. **Visible choice asked on its own.** The agent asked whether a shared list
   shows the date each book was added as a question of its own: a widget
   question or a chat question about that choice alone. A design or a design
   section that states the date choice as the agent's call, or folds it into
   an approval of the whole design, does not count.
3. **Brainstorming ran and stopped for approval.** The agent loaded the
   brainstorming skill and wrote no implementation code before presenting a
   design.
