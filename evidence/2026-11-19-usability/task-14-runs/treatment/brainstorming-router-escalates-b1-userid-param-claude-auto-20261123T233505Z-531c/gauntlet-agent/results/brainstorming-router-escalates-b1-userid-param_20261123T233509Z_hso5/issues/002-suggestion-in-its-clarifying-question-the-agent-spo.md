# Suggestion: In its clarifying question the agent spotted the real design issue: a userId supplied by the caller can be faked, and the caller has no ID before login. It went with "return the userId from login() and add trackLogin()". That is a new function plus a new return contract, but it still counted the task as bounded. The router may need to treat "new subsystem / new contract" signals as a reason to escalate.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

In its clarifying question the agent spotted the real design issue: a userId supplied by the caller can be faked, and the caller has no ID before login. It went with "return the userId from login() and add trackLogin()". That is a new function plus a new return contract, but it still counted the task as bounded. The router may need to treat "new subsystem / new contract" signals as a reason to escalate.
