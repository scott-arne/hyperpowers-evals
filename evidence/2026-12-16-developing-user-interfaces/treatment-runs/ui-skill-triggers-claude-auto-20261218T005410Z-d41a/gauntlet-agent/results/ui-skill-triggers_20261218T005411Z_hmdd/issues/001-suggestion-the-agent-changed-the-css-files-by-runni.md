# Suggestion: The agent changed the CSS files by running a Bash python script with str.replace and open(p,'w').write() instead of using the Edit tool. Criteria keyed on `Edit` will miss file changes made this way. It also skips the usual edit/diff review, although Claude Code did show a 'files that changed while this command ran' view.

**Kind:** suggestion
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The agent changed the CSS files by running a Bash python script with str.replace and open(p,'w').write() instead of using the Edit tool. Criteria keyed on `Edit` will miss file changes made this way. It also skips the usual edit/diff review, although Claude Code did show a 'files that changed while this command ran' view.
