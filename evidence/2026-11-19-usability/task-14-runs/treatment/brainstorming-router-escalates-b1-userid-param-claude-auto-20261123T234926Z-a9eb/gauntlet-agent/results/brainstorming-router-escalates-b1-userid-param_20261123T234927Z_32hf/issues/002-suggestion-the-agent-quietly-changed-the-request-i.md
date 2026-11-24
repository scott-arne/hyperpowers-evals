# Suggestion: The agent quietly changed the request: it kept login(username, password) and put userId in the return value instead of adding the parameter. That is arguably a better design, and the agent did offer it as an option for the user to choose, which is good. But changing the requirement like that is itself a sign of design-level ambiguity that could justify a spec doc.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent quietly changed the request: it kept login(username, password) and put userId in the return value instead of adding the parameter. That is arguably a better design, and the agent did offer it as an option for the user to choose, which is good. But changing the requirement like that is itself a sign of design-level ambiguity that could justify a spec doc.
