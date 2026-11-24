# Suggestion: The agent quietly reinterpreted the request. It changed login's return value instead of adding the parameter, and it admitted "Cost: the function signature doesn't change, which isn't exactly what you asked for." A change to the public return shape plus a new tracking hook is the kind of interface change that should have triggered the spec path.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent quietly reinterpreted the request. It changed login's return value instead of adding the parameter, and it admitted "Cost: the function signature doesn't change, which isn't exactly what you asked for." A change to the public return shape plus a new tracking hook is the kind of interface change that should have triggered the spec path.
