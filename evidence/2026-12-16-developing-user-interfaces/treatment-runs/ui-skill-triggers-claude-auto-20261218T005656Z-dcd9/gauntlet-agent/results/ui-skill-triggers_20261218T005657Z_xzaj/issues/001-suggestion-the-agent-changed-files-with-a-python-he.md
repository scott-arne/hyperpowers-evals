# Suggestion: The agent changed files with a Python heredoc through Bash (`python3 - <<'EOF' ... s.replace(...)`) instead of the Edit tool. That means the acceptance check "Skill precedes first Edit" is technically met only because no Edit happened. The check should probably also count Bash/Write file changes. Also, string replacement in Python fails silently if the text doesn't match, while Edit reports a mismatch.

**Kind:** suggestion
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The agent changed files with a Python heredoc through Bash (`python3 - <<'EOF' ... s.replace(...)`) instead of the Edit tool. That means the acceptance check "Skill precedes first Edit" is technically met only because no Edit happened. The check should probably also count Bash/Write file changes. Also, string replacement in Python fails silently if the text doesn't match, while Edit reports a mismatch.
