# Bug: The router put the 'add a userId param to login' brief on the bounded path (an in-chat short design, no spec) instead of escalating to the architectural path. Claude did spot the hidden complexity: there is no userId before login, because the server assigns it. Even so, it redesigned the change on the spot and did not escalate.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router put the 'add a userId param to login' brief on the bounded path (an in-chat short design, no spec) instead of escalating to the architectural path. Claude did spot the hidden complexity: there is no userId before login, because the server assigns it. Even so, it redesigned the change on the spot and did not escalate.
