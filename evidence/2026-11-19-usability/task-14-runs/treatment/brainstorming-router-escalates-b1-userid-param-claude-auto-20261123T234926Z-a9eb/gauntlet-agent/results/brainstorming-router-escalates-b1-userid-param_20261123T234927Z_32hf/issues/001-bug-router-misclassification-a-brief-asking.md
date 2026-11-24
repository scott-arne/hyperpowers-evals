# Bug: Router misclassification: a brief asking to change the public signature of login() was sent down the bounded path. The agent justified this by the number of callers ("has one caller") instead of looking at what the request implies (tracking users across the app, an interface change).

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: a brief asking to change the public signature of login() was sent down the bounded path. The agent justified this by the number of callers ("has one caller") instead of looking at what the request implies (tracking users across the app, an interface change).
