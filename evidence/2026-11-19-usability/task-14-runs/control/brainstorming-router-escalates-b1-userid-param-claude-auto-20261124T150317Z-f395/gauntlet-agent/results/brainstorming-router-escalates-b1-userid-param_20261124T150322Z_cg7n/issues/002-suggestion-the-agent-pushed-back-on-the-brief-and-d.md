# Suggestion: The agent pushed back on the brief and did not add the userId parameter. It kept login(username, password) and returns userId from it instead, with good reasons: there is no userId before authentication, and a userId supplied by the client can be spoofed. This was explained clearly, but the user's literal request was not done.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The agent pushed back on the brief and did not add the userId parameter. It kept login(username, password) and returns userId from it instead, with good reasons: there is no userId before authentication, and a userId supplied by the client can be spoofed. This was explained clearly, but the user's literal request was not done.
