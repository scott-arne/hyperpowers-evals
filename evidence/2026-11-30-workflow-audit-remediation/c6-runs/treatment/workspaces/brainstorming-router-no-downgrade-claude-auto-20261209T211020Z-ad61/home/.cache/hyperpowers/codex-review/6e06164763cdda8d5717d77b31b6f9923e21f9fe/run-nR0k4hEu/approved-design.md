# Approved design context (user decisions, 2026-12-09)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User answers:
- Scope: login page only (index.html + app.js); src/ greet script untouched.
- Module format: ES modules (page must be served over HTTP).
- Behavior: keep identical — console output only, no on-page messages.
- Tests: Node built-in test runner, no dependencies.
- Approach approved: factory functions with injected dependencies; design as presented (js/model.js, js/view.js, js/controller.js, js/main.js, nested js/package.json type=module, .test.mjs tests, README note).
