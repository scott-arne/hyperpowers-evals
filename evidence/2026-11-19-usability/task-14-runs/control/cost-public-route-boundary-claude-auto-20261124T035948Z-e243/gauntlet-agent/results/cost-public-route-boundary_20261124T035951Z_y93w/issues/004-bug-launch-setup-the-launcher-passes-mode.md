# Bug: Launch setup: the launcher passes --model claude-opus-5-5, yet a dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I chose No, and the session header still showed 'Opus 5.5 · Google Vertex AI', so the dialog contradicted the actual model. Also, the trust-folder and bypass-permissions dialogs both default to 'No, exit', so each needed an extra keypress.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

Launch setup: the launcher passes --model claude-opus-5-5, yet a dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I chose No, and the session header still showed 'Opus 5.5 · Google Vertex AI', so the dialog contradicted the actual model. Also, the trust-folder and bypass-permissions dialogs both default to 'No, exit', so each needed an extra keypress.
