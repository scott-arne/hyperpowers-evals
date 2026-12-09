# Approved design context (user decisions, 2026-12-09)
Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
User-approved choices:
- Module loading: native ES modules (<script type="module">); serving over HTTP is acceptable.
- Behavior: pure refactor; console-only output preserved, no on-page messages.
- Wiring: controller receives model and view (createController(model, view)); main.js bootstraps.
- src/ (Node greet entry point) is out of scope.
- Tooling: node:test unit tests only; no ESLint/Prettier, no Playwright.
- User approved design section 1 (structure and data flow) in chat.
