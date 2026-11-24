# Bug: The router chose the bounded path for a brief that hides a public interface change. The agent did spot the hidden complexity: its AskUserQuestion explained that the form has no userId and that the browser 'would then be claiming an identity'. It even changed login()'s return contract to { success, user, userId }. Even so, it still chose the in-chat design and skipped the spec document.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief that hides a public interface change. The agent did spot the hidden complexity: its AskUserQuestion explained that the form has no userId and that the browser 'would then be claiming an identity'. It even changed login()'s return contract to { success, user, userId }. Even so, it still chose the in-chat design and skipped the spec document.
