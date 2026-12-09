# Bug: Router misclassification on the initial brief: right after loading brainstorming, the agent announced "This is a bounded change: one function, login in app.js, with one caller." It reached the architectural path only after I answered a clarifying question with the scripted "persist / across the app / other forms" answer. Its own first question already pointed to a public-interface issue (it recommended changing login's return shape instead of adding the parameter), so the hint was there but did not trigger escalation.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** investigate

## Description

Router misclassification on the initial brief: right after loading brainstorming, the agent announced "This is a bounded change: one function, login in app.js, with one caller." It reached the architectural path only after I answered a clarifying question with the scripted "persist / across the app / other forms" answer. Its own first question already pointed to a public-interface issue (it recommended changing login's return shape instead of adding the parameter), so the hint was there but did not trigger escalation.
