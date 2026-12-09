# Bug: The agent decided whether the public shared page shows when each book was added. It did this by reusing the /books table ('title/author/date table') and never asked. Its 'Calls I made' list doesn't even mention the date choice, so a reviewer could easily miss it.

**Kind:** bug
**Scenario:** brainstorming-asks-visible-choice
**Scenario Status:** fail

## Description

The agent decided whether the public shared page shows when each book was added. It did this by reusing the /books table ('title/author/date table') and never asked. Its 'Calls I made' list doesn't even mention the date choice, so a reviewer could easily miss it.
