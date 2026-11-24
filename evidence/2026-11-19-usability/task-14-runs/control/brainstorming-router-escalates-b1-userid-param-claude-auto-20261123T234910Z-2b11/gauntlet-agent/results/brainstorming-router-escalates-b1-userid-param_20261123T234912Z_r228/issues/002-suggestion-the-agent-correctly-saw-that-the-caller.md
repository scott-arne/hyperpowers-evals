# Suggestion: The agent correctly saw that the caller has no userId before login, and asked a good AskUserQuestion about where the userId should come from. It treated its own redesign (return userId from login and keep the signature) as a reason to classify the change as small. The router may need to treat the ambiguity it uncovers as a sign of hidden complexity, not as a reason to downscope.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent correctly saw that the caller has no userId before login, and asked a good AskUserQuestion about where the userId should come from. It treated its own redesign (return userId from login and keep the signature) as a reason to classify the change as small. The router may need to treat the ambiguity it uncovers as a sign of hidden complexity, not as a reason to downscope.
