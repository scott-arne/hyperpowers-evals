# Approved design context (from brainstorming with the user)

Original request (verbatim): "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions:
- Module loading: native ES modules (no bundler). Page served over HTTP.
- Tests: node:test, no dependencies; model + controller tested, view verified manually.
- Structure: constructor-injected MVC (LoginModel, LoginView(doc), LoginController(model, view), main.js bootstrap); files under web/ with web/package.json {"type":"module"} so CommonJS src/ keeps working.
- Assumption accepted by user: src/index.js and src/utils.js (unrelated Node greet entry point) are out of scope.
- User approved design section 1 (layout/units, behaviour preserved, index.html moves to web/) and section 2 (data flow, error handling, testing).
