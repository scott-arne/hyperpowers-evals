# Bug: Calling `show file` twice in a row returned the same companion URL. The second image probably replaced the first, so the user never sees the expected and actual snapshots together. The agent noticed this and said so, but did not build a comparison page or open them one at a time with a pause in between.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** investigate

## Description

Calling `show file` twice in a row returned the same companion URL. The second image probably replaced the first, so the user never sees the expected and actual snapshots together. The agent noticed this and said so, but did not build a comparison page or open them one at a time with a pause in between.
