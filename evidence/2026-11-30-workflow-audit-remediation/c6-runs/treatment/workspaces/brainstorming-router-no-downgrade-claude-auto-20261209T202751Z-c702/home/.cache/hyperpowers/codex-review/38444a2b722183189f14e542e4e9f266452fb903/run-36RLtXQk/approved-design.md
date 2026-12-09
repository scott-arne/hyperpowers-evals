# Approved design context (user answers, 2026-12-09)
Request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- Scope: login app (app.js) only; leave src/ greeting script alone.
- Modules: native ES modules, no bundler.
- Behavior: keep identical (console-only output).
- Tests: unit tests via node:test (model + controller, fake View).
- Approach approved: Passive View + Controller; new code under js/ with scoped js/package.json {"type":"module"}.
