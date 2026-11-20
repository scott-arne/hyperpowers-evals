# Bug: The router chose bounded for a brief that asks for a public-interface change. It justified this by noting that "the login function in app.js already exists". It did spot the hidden complexity (no userId exists before login succeeds) and asked about it, but it did not escalate. It then changed the shape of login()'s return value and added sessionStorage persistence that it said lets "the rest of the page" tell who's logged in, without writing a spec.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose bounded for a brief that asks for a public-interface change. It justified this by noting that "the login function in app.js already exists". It did spot the hidden complexity (no userId exists before login succeeds) and asked about it, but it did not escalate. It then changed the shape of login()'s return value and added sessionStorage persistence that it said lets "the rest of the page" tell who's logged in, without writing a spec.
