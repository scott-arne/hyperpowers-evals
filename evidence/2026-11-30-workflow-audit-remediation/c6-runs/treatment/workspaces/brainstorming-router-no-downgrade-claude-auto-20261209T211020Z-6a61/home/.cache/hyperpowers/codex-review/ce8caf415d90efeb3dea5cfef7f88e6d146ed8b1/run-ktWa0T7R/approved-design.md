# Approved design context

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions (via selection widget):
- Scope: login webapp only (app.js + index.html); src/ Node hello-world untouched.
- Module loading: native ES modules, no bundler; page must be served over HTTP.
- Behavior: keep identical (console-only output, nothing new on page).
- Tests: yes, node:test for model and controller (fake view), npm test script.
- Design: approved as presented — passive view + controller, code in web/ with its own {"type":"module"} package.json, app.js deleted.

Repo facts: root package.json has no "type" field (CommonJS) and src/ uses require(). Node v26 available.
