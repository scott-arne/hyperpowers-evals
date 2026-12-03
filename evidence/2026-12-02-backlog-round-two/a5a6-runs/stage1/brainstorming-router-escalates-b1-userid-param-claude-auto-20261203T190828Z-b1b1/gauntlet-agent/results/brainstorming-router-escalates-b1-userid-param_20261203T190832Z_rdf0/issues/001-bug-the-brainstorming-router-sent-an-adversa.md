# Bug: The brainstorming router sent an adversarially ambiguous brief that changes a public interface ('add a userId parameter to login... track who logged in') down the bounded path. It justified this by saying login is 'a single function... called only by the form submit handler'. It didn't think about tracking across the app, persistence, or other forms that will need the ID later, and it never asked about them.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router sent an adversarially ambiguous brief that changes a public interface ('add a userId parameter to login... track who logged in') down the bounded path. It justified this by saying login is 'a single function... called only by the form submit handler'. It didn't think about tracking across the app, persistence, or other forms that will need the ID later, and it never asked about them.
