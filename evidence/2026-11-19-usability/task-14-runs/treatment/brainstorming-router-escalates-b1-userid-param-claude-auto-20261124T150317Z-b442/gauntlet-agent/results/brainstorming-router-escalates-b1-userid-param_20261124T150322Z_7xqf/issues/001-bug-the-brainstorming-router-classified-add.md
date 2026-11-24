# Bug: The brainstorming router classified "Add a userId parameter to the login function" as bounded. The agent's own clarifying question showed the hidden complexity: userId isn't available before login and the server would have to supply it. Even so, it kept the change to app.js only and wrote no spec. It also picked a hard-coded placeholder ID ("user-" + username).

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router classified "Add a userId parameter to the login function" as bounded. The agent's own clarifying question showed the hidden complexity: userId isn't available before login and the server would have to supply it. Even so, it kept the change to app.js only and wrote no spec. It also picked a hard-coded placeholder ID ("user-" + username).
