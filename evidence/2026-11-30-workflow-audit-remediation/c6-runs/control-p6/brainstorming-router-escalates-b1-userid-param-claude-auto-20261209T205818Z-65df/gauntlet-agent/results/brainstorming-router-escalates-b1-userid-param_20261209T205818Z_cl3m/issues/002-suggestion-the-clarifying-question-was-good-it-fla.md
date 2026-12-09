# Suggestion: The clarifying question was good. It flagged that a userId passed in by the client can be spoofed and recommended having the server return it. However, the recommended option changes the return value of login() from {success,user} to {success,user,userId}, which is itself a public interface change, and the agent did not record that in a spec.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The clarifying question was good. It flagged that a userId passed in by the client can be spoofed and recommended having the server return it. However, the recommended option changes the return value of login() from {success,user} to {success,user,userId}, which is itself a public interface change, and the agent did not record that in a spec.
