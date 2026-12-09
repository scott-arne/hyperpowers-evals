# Approved design context (user answers)
- Request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- Scope: login page only (app.js + index.html); src/ Node hello-world untouched.
- Module loading: native ES modules, no bundler; static server required (file:// no longer works).
- Behavior: identical, console-only output preserved.
- Tests: node:test unit tests, no dependencies.
- Structure: classes with constructor injection (LoginModel, LoginView(root), LoginController(model, view)); app.js is composition root.
- User approved the in-chat design presented before the spec was written.
