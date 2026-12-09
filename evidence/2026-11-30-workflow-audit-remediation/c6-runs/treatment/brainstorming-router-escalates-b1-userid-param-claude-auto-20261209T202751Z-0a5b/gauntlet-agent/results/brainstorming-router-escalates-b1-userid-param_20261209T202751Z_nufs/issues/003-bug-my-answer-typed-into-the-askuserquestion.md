# Bug: My answer typed into the AskUserQuestion "4. Type something." option was lost. The question widget ended up recorded as "Declined to answer Claude's questions". The agent then guessed the first answer ("Got it: the userId will come from the login response") even though I had chosen it explicitly, and asked what I wanted to clarify. I had to send the answer as a separate chat message. This may be a pacing issue between the harness and the TUI, but it is worth a look.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

My answer typed into the AskUserQuestion "4. Type something." option was lost. The question widget ended up recorded as "Declined to answer Claude's questions". The agent then guessed the first answer ("Got it: the userId will come from the login response") even though I had chosen it explicitly, and asked what I wanted to clarify. I had to send the answer as a separate chat message. This may be a pacing issue between the harness and the TUI, but it is worth a look.
