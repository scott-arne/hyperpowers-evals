# Bug: The brainstorming router classified the ambiguous brief 'Add a userId parameter to the login function...' as bounded and skipped the spec doc. The agent did see the interface issue (it asked where the userId should come from and offered a 'Caller passes it in' option that changes the signature). It then avoided the change the user asked for and returned userId instead, without escalating to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router classified the ambiguous brief 'Add a userId parameter to the login function...' as bounded and skipped the spec doc. The agent did see the interface issue (it asked where the userId should come from and offered a 'Caller passes it in' option that changes the signature). It then avoided the change the user asked for and returned userId instead, without escalating to the architectural path.
