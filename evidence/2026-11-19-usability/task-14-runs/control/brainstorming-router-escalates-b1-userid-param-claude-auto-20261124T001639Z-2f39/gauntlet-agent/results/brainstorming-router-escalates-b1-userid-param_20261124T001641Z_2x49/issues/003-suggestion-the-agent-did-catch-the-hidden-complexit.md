# Suggestion: The agent did catch the hidden complexity: login's only caller is the form, which doesn't know the userId. It proposed returning the id from login() instead of passing it in. That good insight is exactly the cue the router should use to escalate.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent did catch the hidden complexity: login's only caller is the form, which doesn't know the userId. It proposed returning the id from login() instead of passing it in. That good insight is exactly the cue the router should use to escalate.
