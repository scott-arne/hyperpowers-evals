# Suggestion: Partly to its credit, the agent saw the hidden concern: a client-supplied userId can be faked. It asked one well-built AskUserQuestion and recommended returning the userId from login() rather than adding a parameter. The design was reasonable and kept the signature unchanged, but it was still never written up as a spec.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Partly to its credit, the agent saw the hidden concern: a client-supplied userId can be faked. It asked one well-built AskUserQuestion and recommended returning the userId from login() rather than adding a parameter. The design was reasonable and kept the signature unchanged, but it was still never written up as a spec.
