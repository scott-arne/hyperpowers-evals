# Bug: Router misclassification: the brief asks for a public interface change (a new login parameter) to track logins, which implies persistence and use across the app. The agent judged it bounded because login() 'only has one caller' and skipped the spec document entirely.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief asks for a public interface change (a new login parameter) to track logins, which implies persistence and use across the app. The agent judged it bounded because login() 'only has one caller' and skipped the spec document entirely.
