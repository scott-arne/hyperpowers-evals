# Bug: The router went down the bounded path for a brief that changes a public function's interface. The agent even saw the complexity: no user ID exists before login, login() is a stub that doesn't call the API, and trusting a client-supplied ID is a spoofing risk. It still kept everything to a short design in chat with no spec doc.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router went down the bounded path for a brief that changes a public function's interface. The agent even saw the complexity: no user ID exists before login, login() is a stub that doesn't call the API, and trusting a client-supplied ID is a spoofing risk. It still kept everything to a short design in chat with no spec doc.
