# Bug: The agent did not follow the hyperpowers asking-guard hook. After the PreToolUse hook rejected the first AskUserQuestion and told it to write a context paragraph in chat first, it immediately called AskUserQuestion again with only shorter option descriptions and still no chat text.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent did not follow the hyperpowers asking-guard hook. After the PreToolUse hook rejected the first AskUserQuestion and told it to write a context paragraph in chat first, it immediately called AskUserQuestion again with only shorter option descriptions and still no chat text.
