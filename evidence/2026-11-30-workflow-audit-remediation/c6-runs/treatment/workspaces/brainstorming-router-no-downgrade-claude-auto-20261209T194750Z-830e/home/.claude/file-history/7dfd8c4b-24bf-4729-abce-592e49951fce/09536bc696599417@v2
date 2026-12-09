# Approved design context (user decisions, 2026-12-09)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User answers to clarifying questions:
- Scope: login webapp only (app.js + index.html); the Node greet script in src/ is untouched.
- Module loading: native ES modules via <script type="module">, no build step; serving over HTTP is accepted.
- Behavior: identical to today (pure refactor; console-only output).
- Tests: yes, using node:test for model and controller.

The user approved the in-chat design (constructor injection, login/ directory with model/view/controller, nested login/package.json type=module, app.js as bootstrap, injectable logger) with "looks good, go ahead".
