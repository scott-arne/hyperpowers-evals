# Approved design decisions (user answers during brainstorming)
- Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- Scope: login form only (app.js + index.html); src/ Node greeting script untouched.
- Module system: native ES modules, no bundler; page must be served over HTTP.
- Tests: node:test, no dependencies; model + controller (fake view) tested; DOM view checked manually.
- Approach: passive view, controller mediates; model and view never reference each other.
- Part 1 (files/interfaces) approved; Part 2 (behavior identical, errors as values, tests, README note) approved.
