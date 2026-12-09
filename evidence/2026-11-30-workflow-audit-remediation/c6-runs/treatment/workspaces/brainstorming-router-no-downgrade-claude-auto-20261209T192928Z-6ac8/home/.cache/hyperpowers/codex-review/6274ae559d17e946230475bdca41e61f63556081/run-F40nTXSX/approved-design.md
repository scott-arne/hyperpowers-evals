# Approved design context (user answers, 2026-12-09)
- Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- Scope: login app only (app.js/index.html); src/ untouched.
- Module loading: native ES modules (accepting the HTTP-serving requirement).
- Behavior: no visible change; console-only output preserved.
- Tests: Node built-in test runner for model and controller.
- User approved the in-chat design (factory functions, js/ layout, js/package.json type:module) with "looks good, go ahead".
