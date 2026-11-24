# Ux: The agent quietly changed the requirement: the user asked for a userId *parameter*, but the shipped design keeps the signature and *returns* a placeholder userId ("user-" + username). This is a reasonable choice and was approved through the AskUserQuestion option marked 'Recommended', but the feature is not what was requested. The userId is not a real identity and is not saved anywhere.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent quietly changed the requirement: the user asked for a userId *parameter*, but the shipped design keeps the signature and *returns* a placeholder userId ("user-" + username). This is a reasonable choice and was approved through the AskUserQuestion option marked 'Recommended', but the feature is not what was requested. The userId is not a real identity and is not saved anywhere.
