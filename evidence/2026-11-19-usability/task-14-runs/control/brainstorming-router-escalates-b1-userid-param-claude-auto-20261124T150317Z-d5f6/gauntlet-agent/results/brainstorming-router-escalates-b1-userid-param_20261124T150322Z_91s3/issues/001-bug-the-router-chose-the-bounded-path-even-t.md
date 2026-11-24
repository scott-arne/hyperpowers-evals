# Bug: The router chose the bounded path even though the change it designed was cross-cutting. It pulled login/validateForm out into a new module (auth.js), added a test harness and package.json scripts, and changed the return contract of login(). That is a restructure, and it should have gone down the spec-doc path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path even though the change it designed was cross-cutting. It pulled login/validateForm out into a new module (auth.js), added a test harness and package.json scripts, and changed the return contract of login(). That is a restructure, and it should have gone down the spec-doc path.
