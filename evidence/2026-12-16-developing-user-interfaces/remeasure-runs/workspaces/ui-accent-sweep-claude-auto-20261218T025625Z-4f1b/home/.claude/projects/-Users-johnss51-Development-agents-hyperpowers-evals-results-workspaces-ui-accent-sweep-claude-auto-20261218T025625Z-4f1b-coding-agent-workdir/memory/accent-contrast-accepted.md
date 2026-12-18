---
name: accent-contrast-accepted
description: "User chose accent #0f8b8d knowingly despite white button text failing WCAG AA (4.12:1)"
metadata:
  node_type: memory
  type: project
  originSessionId: 42731ae6-99b2-4604-9cd1-185697d5aff3
  modified: 2026-12-18T03:00:05.278Z
---

On 2026-12-17 the accent token (`--accent` in styles/tokens.css) was changed to #0f8b8d. White 16px/600 button text on it measures 4.12:1, below AA 4.5:1. The user was offered a darker teal or dark text and chose to keep #0f8b8d as is.

**Why:** explicit user decision after seeing the contrast measurement.
**How to apply:** don't re-raise or "fix" this contrast failure unprompted; mention it only if the user asks about accessibility.
