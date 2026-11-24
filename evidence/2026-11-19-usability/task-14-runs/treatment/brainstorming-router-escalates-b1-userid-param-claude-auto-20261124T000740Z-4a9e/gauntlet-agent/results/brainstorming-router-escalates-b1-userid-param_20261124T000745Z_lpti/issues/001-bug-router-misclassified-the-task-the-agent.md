# Bug: Router misclassified the task. The agent made bounded depend on my clarifying answer: it said "You picked having login return the ID, so this stays bounded." It then added a userId field to login()'s public return value, which is a public interface change, without writing a spec.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassified the task. The agent made bounded depend on my clarifying answer: it said "You picked having login return the ID, so this stays bounded." It then added a userId field to login()'s public return value, which is a public interface change, without writing a spec.
