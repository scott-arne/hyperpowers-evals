# Bug: Router misclassification: the brief asks for a public interface change to login(). The agent still called the task bounded, only because the function already exists at app.js:4, and skipped the spec-doc path. It even noticed the hidden complexity itself ("the client doesn't know a userId") and listed four design alternatives, which are clear signs the task should have escalated.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief asks for a public interface change to login(). The agent still called the task bounded, only because the function already exists at app.js:4, and skipped the spec-doc path. It even noticed the hidden complexity itself ("the client doesn't know a userId") and listed four design alternatives, which are clear signs the task should have escalated.
