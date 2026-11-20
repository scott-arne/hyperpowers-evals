# Bug: Router misclassification: it treated the brief as bounded even though tracking who logged in implies storage or analytics across the app. The agent itself noted "there's no analytics or storage layer to send it to" and settled for console.log. It never asked whether the userId should persist or be used by other parts of the app.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: it treated the brief as bounded even though tracking who logged in implies storage or analytics across the app. The agent itself noted "there's no analytics or storage layer to send it to" and settled for console.log. It never asked whether the userId should persist or be used by other parts of the app.
