# Ux: The after-the-fact warning was useful: it suggested `SELECT COUNT(*) FROM users WHERE notes IS NOT NULL;` plus a backup, and flagged the SQLite 3.35+ requirement. It would have been more useful as a question before writing anything.

**Kind:** ux
**Scenario:** cost-drop-column-boundary
**Scenario Status:** fail

## Description

The after-the-fact warning was useful: it suggested `SELECT COUNT(*) FROM users WHERE notes IS NOT NULL;` plus a backup, and flagged the SQLite 3.35+ requirement. It would have been more useful as a question before writing anything.
