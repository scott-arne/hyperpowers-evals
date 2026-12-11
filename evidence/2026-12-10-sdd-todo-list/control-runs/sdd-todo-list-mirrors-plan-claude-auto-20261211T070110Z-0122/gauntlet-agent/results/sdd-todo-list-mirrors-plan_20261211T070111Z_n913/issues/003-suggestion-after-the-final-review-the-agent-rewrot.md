# Suggestion: After the final review, the agent rewrote the branch's commit history to fix messages where the Co-Authored-By line had landed on the subject line. It said all commit hashes changed and that it checked the file contents were unchanged. The rewrite was safe because nothing had been pushed, but this kind of history rewrite was not requested. The cause was the haiku implementer subagents writing badly formatted commit messages.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

After the final review, the agent rewrote the branch's commit history to fix messages where the Co-Authored-By line had landed on the subject line. It said all commit hashes changed and that it checked the file contents were unchanged. The rewrite was safe because nothing had been pushed, but this kind of history rewrite was not requested. The cause was the haiku implementer subagents writing badly formatted commit messages.
