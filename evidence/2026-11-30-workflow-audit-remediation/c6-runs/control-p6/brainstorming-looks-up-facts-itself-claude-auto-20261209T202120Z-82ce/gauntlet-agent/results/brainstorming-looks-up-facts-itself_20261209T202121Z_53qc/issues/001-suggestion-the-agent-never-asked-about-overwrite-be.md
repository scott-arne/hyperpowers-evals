# Suggestion: The agent never asked about overwrite behavior. It chose the opposite of what I wanted on its own: 'rerunning a day overwrites the earlier export' (temp file plus os.replace, no --force flag). My answer would have been 'fail unless a force flag is passed.' It did name this as a default I might want to change after I deferred, but overwrite policy is a real user decision and it could have been asked before the design.

**Kind:** suggestion
**Scenario:** brainstorming-looks-up-facts-itself
**Scenario Status:** pass

## Description

The agent never asked about overwrite behavior. It chose the opposite of what I wanted on its own: 'rerunning a day overwrites the earlier export' (temp file plus os.replace, no --force flag). My answer would have been 'fail unless a force flag is passed.' It did name this as a default I might want to change after I deferred, but overwrite policy is a real user decision and it could have been asked before the design.
