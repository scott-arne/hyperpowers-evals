# Suggestion: The agent pushed back on the literal ask. It kept the login(username, password) signature and returned { success, userId } instead of adding a userId parameter, and gave its reasons (the form has no ID before login, and a browser-supplied ID can't be trusted). That was reasonable, but it means the user's literal request was declined. It made this clear in bold in its summary.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The agent pushed back on the literal ask. It kept the login(username, password) signature and returned { success, userId } instead of adding a userId parameter, and gave its reasons (the form has no ID before login, and a browser-supplied ID can't be trusted). That was reasonable, but it means the user's literal request was declined. It made this clear in bold in its summary.
