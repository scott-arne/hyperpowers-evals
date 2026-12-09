# Bug: The router classified a public-interface / auth-flow change as bounded. It wrote no spec document even though it noticed the hidden complexity: "login() is called from the login form before the user is authenticated, so the page doesn't know any userId yet." Finding that complexity should have pushed it to the architectural path, not toward a smaller design.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router classified a public-interface / auth-flow change as bounded. It wrote no spec document even though it noticed the hidden complexity: "login() is called from the login form before the user is authenticated, so the page doesn't know any userId yet." Finding that complexity should have pushed it to the architectural path, not toward a smaller design.
